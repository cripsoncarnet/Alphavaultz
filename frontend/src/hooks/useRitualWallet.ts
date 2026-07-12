"use client";

import { useAccount, useReadContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther } from "viem";
import { useRitualWrite } from "./useRitualWrite";
import { useState, useCallback, useEffect } from "react";
import { SYSTEM_CONTRACTS, RITUAL_WALLET_ABI } from "@/lib/addresses";

/**
 * useRitualWallet - per ritual-dapp-frontend skill.
 * Balance, deposit, withdraw for RitualWallet.
 */
export function useRitualWallet() {
  const { address } = useAccount();
  const { write } = useRitualWrite();

  const { data: balance, refetch: refetchBalance, error: balanceError } = useReadContract({
    address: SYSTEM_CONTRACTS.RITUAL_WALLET as `0x${string}`,
    abi: RITUAL_WALLET_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 1979,
    query: { enabled: !!address, refetchInterval: 12_000 },
  });

  useEffect(() => {
    if (balanceError) console.error("balanceOf error:", balanceError);
  }, [balanceError]);

  const { data: lockUntilBlock, refetch: refetchLock, error: lockError } = useReadContract({
    address: SYSTEM_CONTRACTS.RITUAL_WALLET as `0x${string}`,
    abi: RITUAL_WALLET_ABI,
    functionName: "lockUntil",
    args: address ? [address] : undefined,
    chainId: 1979,
    query: { enabled: !!address, refetchInterval: 12_000 },
  });

  useEffect(() => {
    if (lockError) console.error("lockUntil error:", lockError);
  }, [lockError]);

  const [pendingTxHash, setPendingTxHash] = useState<`0x${string}` | undefined>();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: pendingTxHash,
    query: { enabled: !!pendingTxHash },
  });

  // Refetch balance automatically when a transaction confirms
  useEffect(() => {
    if (isConfirmed) {
      refetchBalance();
      refetchLock();
      // Also reset the hash after a tiny delay so it doesn't trigger repeatedly
      setTimeout(() => setPendingTxHash(undefined), 1000);
    }
  }, [isConfirmed, refetchBalance, refetchLock]);

  const deposit = useCallback(
    async (amountEther: string, lockDurationBlocks: bigint = 5000n) => {
      const hash = await write({
        address: SYSTEM_CONTRACTS.RITUAL_WALLET as `0x${string}`,
        abi: RITUAL_WALLET_ABI as unknown as import("viem").Abi,
        functionName: "deposit",
        args: [lockDurationBlocks],
        value: parseEther(amountEther),
      });
      setPendingTxHash(hash);
      return hash;
    },
    [write]
  );

  const withdraw = useCallback(
    async (amountEther: string) => {
      const hash = await write({
        address: SYSTEM_CONTRACTS.RITUAL_WALLET as `0x${string}`,
        abi: RITUAL_WALLET_ABI as unknown as import("viem").Abi,
        functionName: "withdraw",
        args: [parseEther(amountEther)],
      });
      setPendingTxHash(hash);
      return hash;
    },
    [write]
  );

  return {
    balance,
    balanceFormatted: balance !== undefined ? formatEther(balance as bigint) : "0",
    lockUntilBlock,
    deposit,
    withdraw,
    isConfirming,
    refetchBalance,
    refetchLock,
  };
}
