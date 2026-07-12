"use client";

import { useAccount, useReadContract } from "wagmi";
import { SYSTEM_CONTRACTS, ASYNC_JOB_TRACKER_ABI } from "@/lib/addresses";

/**
 * useSenderLock - per ritual-dapp-frontend skill.
 * Checks if the sender already has a pending async job.
 */
export function useSenderLock() {
  const { address } = useAccount();

  const { data: isLocked, refetch } = useReadContract({
    address: SYSTEM_CONTRACTS.ASYNC_JOB_TRACKER as `0x${string}`,
    abi: ASYNC_JOB_TRACKER_ABI,
    functionName: "hasPendingJobForSender",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 5_000 },
  });

  return {
    isLocked: isLocked ?? false,
    refetch,
    message: isLocked
      ? "You have a pending async job - wait for settlement before submitting another."
      : null,
  };
}
