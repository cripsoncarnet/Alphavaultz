"use client";

import { useSendTransaction } from "wagmi";
import { encodeFunctionData, type Abi } from "viem";

/**
 * useRitualWrite - bypass broken eth_call simulation for async precompiles.
 * Per ritual-dapp-frontend skill: writeContractAsync runs simulateContract
 * which fails on async precompiles. Use sendTransaction with encodeFunctionData.
 */
export function useRitualWrite() {
  const { sendTransactionAsync, isPending } = useSendTransaction();

  async function write({
    address,
    abi,
    functionName,
    args = [],
    value,
    gas = 300_000n,
  }: {
    address: `0x${string}`;
    abi: Abi;
    functionName: string;
    args?: unknown[];
    value?: bigint;
    gas?: bigint;
  }) {
    const data = encodeFunctionData({ abi, functionName, args });
    return sendTransactionAsync({ to: address, data, value, gas });
  }

  return { write, isPending };
}
