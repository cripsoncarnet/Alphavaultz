"use client";

import { useState, useCallback, useEffect } from "react";
import { useAccount, useSendTransaction } from "wagmi";
import { createPublicClient, http } from "viem";
import { ritualChain } from "@/lib/chain";
import {
  HTTP_PRECOMPILE,
  HTTP_METHOD,
  encodeHTTPRequest,
  decodeHTTPEnvelope,
  extractSpcResult,
} from "@/lib/precompiles";
import type { TokenPublicData } from "@/types/research";

/**
 * useTokenData - fetches public token data via HTTP precompile (0x0801).
 *
 * Per ritual-dapp-http skill:
 * 1. Discovers executor via TEEServiceRegistry.getServicesByCapability(0, true)
 * 2. Encodes 13-field HTTP request with executor.teeAddress
 * 3. Sends EIP-1559 tx (maxFeePerGas + maxPriorityFeePerGas - legacy types revert on Ritual)
 * 4. Waits for receipt with spcCalls containing settled output
 * 5. Decodes 5-field HTTP response
 *
 * Per ritual-dapp-http: "One short-running async call per transaction"
 * Per ritual-dapp-http: "Use EIP-1559 fee fields in all examples"
 */
export function useTokenData() {
  const { address } = useAccount();
  const { sendTransactionAsync } = useSendTransaction();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenData, setTokenData] = useState<TokenPublicData | null>(null);
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);

  // Step 1: Discover HTTP executor via server-side API
  // wagmi's useReadContract silently fails on the massive 40-executor response (43KB+)
  // so we use a server-side API route that does the viem readContract and returns only
  // the teeAddress + publicKey we need.
  const [executorAddress, setExecutorAddress] = useState<`0x${string}` | null>(null);
  const [executorPublicKey, setExecutorPublicKey] = useState<`0x${string}` | null>(null);

  useEffect(() => {
    if (!address) return;

    fetch("/api/executors?capability=0")
      .then((res) => res.json())
      .then((data) => {
        if (data.recommended) {
          setExecutorAddress(data.recommended.teeAddress as `0x${string}`);
          setExecutorPublicKey(data.recommended.publicKey as `0x${string}`);
          console.log(
            `[AlphaVault] Executor discovered: ${data.recommended.teeAddress} (${data.count} total)`
          );
        } else {
          console.warn("[AlphaVault] No valid HTTP executors found");
        }
      })
      .catch((err) => {
        console.error("[AlphaVault] Executor discovery failed:", err);
      });
  }, [address]);

  const fetchTokenData = useCallback(
    async (tokenId: string): Promise<{ data: TokenPublicData | null; hash: string | null; error?: string }> => {
      if (!address) {
        setError("Wallet not connected - connect your wallet to fetch TEE-verified data.");
        return { data: null, hash: null };
      }
      if (!executorAddress) {
        setError("No TEE executors available on Ritual Chain - the network may not have active HTTP executors. Try again later.");
        return { data: null, hash: null };
      }

      setLoading(true);
      setError(null);
      setTxHash(null);

      try {
        // Per ritual-dapp-http: plain HTTP GET with 13-field encoding
        const url = `https://api.coingecko.com/api/v3/coins/${tokenId}?localization=false&tickers=false&community_data=false&developer_data=false`;

        const encoded = encodeHTTPRequest({
          executor: executorAddress,
          url,
          method: HTTP_METHOD.GET,
          headerKeys: ["Accept"],
          headerValues: ["application/json"],
          // Per ritual-dapp-http: "ttl must be > 0 and ≤ 500 blocks. Typical value: 100n"
          ttl: 100n,
          // No secrets needed for public CoinGecko API
          encryptedSecrets: [],
          secretSignatures: [],
          // No encrypted response needed for public data
          userPublicKey: "0x",
          dkmsKeyIndex: 0n,
          dkmsKeyFormat: 0,
          piiEnabled: false,
        });

        // Per ritual-dapp-http: "Use EIP-1559 fee fields. If a legacy tx fails with
        // 'transaction type not supported', switch to Type-2 fields."
        const hash = await sendTransactionAsync({
          to: HTTP_PRECOMPILE as `0x${string}`,
          data: encoded,
          gas: 2_000_000n,
          maxFeePerGas: 30_000_000_000n,
          maxPriorityFeePerGas: 2_000_000_000n,
        });
        console.log("[AlphaVault] HTTP Precompile call submitted:", hash);
        setTxHash(hash);

        // Per ritual-dapp-http: async precompile results are in spcCalls of the receipt
        const publicClient = createPublicClient({
          chain: ritualChain,
          transport: http(),
        });

        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        const spcOutput = extractSpcResult(receipt);

        if (!spcOutput) {
          setError("No spcCalls in receipt - transaction may still be settling");
          setLoading(false);
          return { data: null, hash };
        }

        // Per ritual-dapp-http: "Always decode the envelope first, then decode the inner response"
        const result = decodeHTTPEnvelope(spcOutput);

        if (result.mode === "simulation") {
          setError("Response still settling - retry after a few blocks");
          setLoading(false);
          return { data: null, hash };
        }

        if (result.errorMessage) {
          setError(`Executor error: ${result.errorMessage}`);
          setLoading(false);
          return { data: null, hash };
        }

        if (result.statusCode >= 400) {
          setError(
            `HTTP ${result.statusCode}: ${result.body.slice(0, 200)}`
          );
          setLoading(false);
          return { data: null, hash };
        }

        const data = JSON.parse(result.body);
        const parsed: TokenPublicData = {
          id: data.id,
          symbol: data.symbol,
          name: data.name,
          image: data.image?.large || data.image?.small,
          current_price: data.market_data?.current_price?.usd,
          market_cap: data.market_data?.market_cap?.usd,
          total_volume: data.market_data?.total_volume?.usd,
          price_change_percentage_24h:
            data.market_data?.price_change_percentage_24h,
          market_cap_rank: data.market_cap_rank,
          high_24h: data.market_data?.high_24h?.usd,
          low_24h: data.market_data?.low_24h?.usd,
          ath: data.market_data?.ath?.usd,
          ath_change_percentage: data.market_data?.ath_change_percentage?.usd,
          atl: data.market_data?.atl?.usd,
        };

        setTokenData(parsed);
        setLoading(false);
        return { data: parsed, hash };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        let parsedError = msg;
        // Parse common Ritual-specific errors into user-friendly messages
        if (msg.includes("insufficient lock duration")) {
          parsedError = "⚠️ Lock duration expired - Go to Settings → Deposit a small amount (or 0) with a new lock duration (e.g., 5000) to relock your balance.";
        } else if (msg.includes("InsufficientBalance")) {
          parsedError = "⚠️ Insufficient RitualWallet balance - Go to Settings → deposit more RITUAL for precompile fees.";
        } else if (msg.includes("sender locked")) {
          parsedError = "⏳ You have a pending async job - wait for it to settle before submitting another.";
        } else if (msg.includes("User rejected") || msg.includes("user rejected")) {
          parsedError = "Transaction cancelled by user.";
        }
        
        setError(parsedError);
        setLoading(false);
        return { data: null, hash: txHash, error: parsedError };
      }
    },
    [executorAddress, address, sendTransactionAsync]
  );

  return {
    tokenData,
    loading,
    error,
    fetchTokenData,
    executorAddress,
    executorPublicKey,
    hasExecutor: !!executorAddress,
    txHash,
  };
}
