"use client";

import { useEffect, useRef } from "react";
import { useAccount, useSignMessage } from "wagmi";
import {
  initEncryptionFromSignature,
  clearEncryptionKey,
  isEncryptionReady,
} from "@/lib/encryptedStorage";

/**
 * EncryptionGate - derives ECIES encryption key from wallet signature.
 *
 * Per ritual-dapp-secrets skill: keys are derived deterministically from
 * the wallet signature. The same wallet + message always produces the
 * same key, so the user's encrypted data is always recoverable.
 *
 * The key lives in memory only - never stored in localStorage.
 */
export function EncryptionGate({ children }: { children: React.ReactNode }) {
  const { isConnected, address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const initRef = useRef(false);
  const prevAddressRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    // Reset when address changes (different wallet)
    if (prevAddressRef.current && prevAddressRef.current !== address) {
      clearEncryptionKey();
      initRef.current = false;
    }
    prevAddressRef.current = address;

    if (isConnected && !initRef.current && !isEncryptionReady()) {
      initRef.current = true;
      initEncryptionFromSignature(signMessageAsync).catch(() => {
        initRef.current = false;
      });
    }

    if (!isConnected) {
      clearEncryptionKey();
      initRef.current = false;
    }
  }, [isConnected, address, signMessageAsync]);

  return <>{children}</>;
}
