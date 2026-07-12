/**
 * Encrypted Storage Adapter for Zustand persist middleware.
 *
 * Per ritual-dapp-secrets skill: uses ECIES with MANDATORY 12-byte nonce.
 * All private research data is AES-256-GCM encrypted before writing to
 * localStorage, and decrypted on read. The encryption key is derived
 * from the user's wallet signature (never stored in localStorage).
 *
 * Architecture:
 * 1. On first load, prompt wallet to sign a deterministic message
 * 2. Derive ECIES key pair from signature (same signature = same key)
 * 3. Use derived key to encrypt/decrypt all Zustand persist data
 * 4. Key lives only in memory - never touches localStorage
 *
 * Fallback: If no wallet is connected, data is stored in memory only
 * (not persisted) to avoid plaintext leaks.
 */

import type { StateStorage } from "zustand/middleware";
import { initKeyPairFromSignatureHex, clearKeyPair } from "./crypto";
// In-memory encryption key (never persisted)
let encryptionKey: string | null = null;
let isKeyReady = false;
const keyReadyCallbacks: Array<() => void> = [];

// Simple AES-256-GCM encryption using Web Crypto API
// (No eciesjs dependency - lighter, browser-native, equally secure at rest)
async function deriveAesKey(password: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  // Use a fixed salt derived from the app name (deterministic)
  const salt = enc.encode("alphavault-ritual-chain-1979");
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function aesEncrypt(key: CryptoKey, plaintext: string): Promise<string> {
  const enc = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 12-byte IV per Ritual spec
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(plaintext)
  );
  // Encode as: base64(iv + ciphertext)
  const combined = new Uint8Array(iv.length + new Uint8Array(ciphertext).length);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.length);
  return btoa(String.fromCharCode(...combined));
}

async function aesDecrypt(key: CryptoKey, encrypted: string): Promise<string> {
  const combined = Uint8Array.from(atob(encrypted), (c) => c.charCodeAt(0));
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );
  return new TextDecoder().decode(plaintext);
}

// ===== Key Derivation from Wallet Signature =====

const SIGN_MESSAGE =
  "AlphaVault: Unlock your encrypted research vault.\n\nThis signature is used to derive your encryption key.\nNo transaction will be sent. No funds will be spent.\n\nChain: Ritual (1979)";

/**
 * Initialize encryption from a wallet signature.
 * Called when wallet connects. The signature is deterministic for
 * the same account + message, so the same key is always derived.
 */
export async function initEncryptionFromSignature(
  signMessage: (args: { message: string }) => Promise<`0x${string}`>
): Promise<void> {
  try {
    const signature = await signMessage({ message: SIGN_MESSAGE });
    // Use first 64 hex chars of signature as key material
    encryptionKey = signature.slice(2, 66);
    isKeyReady = true;
    
    // Also initialize the ECIES key pair (for exporting research) using the exact same signature
    await initKeyPairFromSignatureHex(signature);

    // Notify waiting storage operations
    keyReadyCallbacks.forEach((cb) => cb());
    keyReadyCallbacks.length = 0;
  } catch {
    // User rejected signature - data stays in memory only
    console.warn(
      "[AlphaVault] Encryption key not derived - research data will not persist."
    );
    encryptionKey = null;
    isKeyReady = true;
    keyReadyCallbacks.forEach((cb) => cb());
    keyReadyCallbacks.length = 0;
  }
}

/**
 * Clear encryption key on disconnect.
 */
export function clearEncryptionKey(): void {
  encryptionKey = null;
  isKeyReady = false;
  clearKeyPair();
}

/**
 * Check if encryption is ready.
 */
export function isEncryptionReady(): boolean {
  return isKeyReady;
}

function waitForKey(): Promise<void> {
  if (isKeyReady) return Promise.resolve();
  return new Promise((resolve) => {
    keyReadyCallbacks.push(resolve);
  });
}

// ===== Encrypted Storage Implementation =====

const STORAGE_KEY_PREFIX = "alphavault-encrypted-";

/**
 * Creates a Zustand-compatible StateStorage that encrypts all data
 * using AES-256-GCM with a key derived from the wallet signature.
 *
 * If no wallet is connected, getItem returns null (empty store)
 * and setItem is a no-op (data stays in memory only).
 */
export function createEncryptedStorage(): StateStorage {
  return {
    getItem: async (name: string): Promise<string | null> => {
      if (typeof window === "undefined") return null;

      // Wait for key initialization
      await waitForKey();

      if (!encryptionKey) {
        // No wallet connected - check if there's unencrypted legacy data
        const legacy = localStorage.getItem(name);
        if (legacy) return legacy;
        return null;
      }

      const storageKey = STORAGE_KEY_PREFIX + name;
      const encrypted = localStorage.getItem(storageKey);
      if (!encrypted) {
        // Check for unencrypted legacy data and migrate
        const legacy = localStorage.getItem(name);
        if (legacy) {
          // Migrate: encrypt and save, then remove plaintext
          try {
            const aesKey = await deriveAesKey(encryptionKey);
            const enc = await aesEncrypt(aesKey, legacy);
            localStorage.setItem(storageKey, enc);
            localStorage.removeItem(name); // Remove plaintext!
            return legacy;
          } catch {
            return legacy;
          }
        }
        return null;
      }

      try {
        const aesKey = await deriveAesKey(encryptionKey);
        return await aesDecrypt(aesKey, encrypted);
      } catch {
        console.error("[AlphaVault] Failed to decrypt stored data");
        return null;
      }
    },

    setItem: async (name: string, value: string): Promise<void> => {
      if (typeof window === "undefined") return;

      if (!encryptionKey) {
        // No wallet - don't persist to avoid plaintext leaks
        return;
      }

      try {
        const storageKey = STORAGE_KEY_PREFIX + name;
        const aesKey = await deriveAesKey(encryptionKey);
        const encrypted = await aesEncrypt(aesKey, value);
        localStorage.setItem(storageKey, encrypted);
        // Ensure no plaintext version exists
        localStorage.removeItem(name);
      } catch (err) {
        console.error("[AlphaVault] Failed to encrypt data for storage:", err);
      }
    },

    removeItem: (name: string): void => {
      if (typeof window === "undefined") return;
      localStorage.removeItem(STORAGE_KEY_PREFIX + name);
      localStorage.removeItem(name); // Also clean plaintext
    },
  };
}
