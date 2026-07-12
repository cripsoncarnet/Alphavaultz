/**
 * ECIES Encryption Helpers - per ritual-dapp-secrets skill
 *
 * Uses eciesjs with MANDATORY 12-byte nonce for Ritual Chain compatibility.
 * Private research data is encrypted client-side so it never exists in plaintext
 * outside the user's browser session.
 *
 * Per ritual-dapp-secrets: "Ritual encrypted-secret payloads require a 12-byte
 * AES-GCM nonce. Some client libraries default to 16, so you must explicitly
 * set 12 before any secret encryption."
 */

// Dynamic import handling for eciesjs (Node.js Buffer dependency)
let eciesModule: typeof import("eciesjs") | null = null;

async function getEcies() {
  if (!eciesModule) {
    eciesModule = await import("eciesjs");
    // MANDATORY: Ritual requires 12-byte AES-GCM nonce. NOT 16.
    eciesModule.ECIES_CONFIG.symmetricNonceLength = 12;
  }
  return eciesModule;
}

// ===== Key Management =====

/**
 * Generate a new ECIES key pair for encrypting private research data.
 */
export async function generateKeyPair(): Promise<{
  privateKey: string;
  publicKey: string;
}> {
  const ec = await getEcies();
  const key = new ec.PrivateKey();
  return {
    privateKey: Buffer.from(key.secret).toString("hex"),
    publicKey: key.publicKey.toHex(),
  };
}

/**
 * Derive a deterministic encryption key from a wallet signature.
 * Per ritual-dapp-secrets: uses the same ECIES scheme as TEE executor keys.
 */
export async function deriveKeyFromSignature(signature: string): Promise<{
  privateKey: string;
  publicKey: string;
}> {
  const ec = await getEcies();
  const seedHex = signature.slice(2, 66); // 32 bytes from signature
  const key = new ec.PrivateKey(Buffer.from(seedHex, "hex"));
  return {
    privateKey: Buffer.from(key.secret).toString("hex"),
    publicKey: key.publicKey.toHex(),
  };
}

// ===== Data Encryption/Decryption =====

/**
 * Encrypt data with a public key using ECIES (12-byte nonce).
 * Per ritual-dapp-secrets: same pattern as encrypting secrets to TEE executor key.
 */
export async function encryptData(
  publicKey: string,
  data: string
): Promise<string> {
  const ec = await getEcies();
  const encrypted = ec.encrypt(publicKey, Buffer.from(data, "utf-8"));
  return `0x${Buffer.from(encrypted).toString("hex")}`;
}

/**
 * Decrypt data with a private key using ECIES.
 */
export async function decryptData(
  privateKey: string,
  encryptedHex: string
): Promise<string> {
  const ec = await getEcies();
  const raw = encryptedHex.startsWith("0x")
    ? encryptedHex.slice(2)
    : encryptedHex;
  const decrypted = ec.decrypt(privateKey, Buffer.from(raw, "hex"));
  return Buffer.from(decrypted).toString("utf-8");
}

// ===== Research Data Encryption =====

/**
 * Encrypt a full research data object for secure export/backup.
 * Uses the same ECIES pattern as Ritual's TEE secret encryption flow.
 */
export async function encryptResearchData(
  publicKey: string,
  researchData: Record<string, unknown>
): Promise<string> {
  const json = JSON.stringify(researchData);
  return encryptData(publicKey, json);
}

/**
 * Decrypt an encrypted research data export.
 */
export async function decryptResearchData(
  privateKey: string,
  encryptedHex: string
): Promise<Record<string, unknown>> {
  const json = await decryptData(privateKey, encryptedHex);
  return JSON.parse(json);
}

/**
 * Encrypt secrets for an executor's TEE public key.
 * Per ritual-dapp-secrets: "Secrets are encrypted using ECIES to the
 * executor's public key. Only the TEE executor can decrypt them inside
 * its secure enclave."
 */
export async function encryptSecretsForExecutor(
  executorPublicKey: string,
  secrets: Record<string, string>
): Promise<`0x${string}`> {
  const ec = await getEcies();
  const json = JSON.stringify(secrets);
  const pubKey = executorPublicKey.startsWith("0x")
    ? executorPublicKey.slice(2)
    : executorPublicKey;
  const encrypted = ec.encrypt(pubKey, Buffer.from(json));
  return `0x${Buffer.from(encrypted).toString("hex")}` as `0x${string}`;
}

// ===== Wallet-Derived Encryption Key =====

// In-memory key pair - derived from wallet signature, NEVER stored in localStorage
let cachedKeyPair: { privateKey: string; publicKey: string } | null = null;

/**
 * Initialize ECIES key pair from an existing wallet signature.
 * The key pair lives in memory only and is cleared on disconnect.
 */
export async function initKeyPairFromSignatureHex(
  signature: string
): Promise<void> {
  cachedKeyPair = await deriveKeyFromSignature(signature);

  // Clean up any legacy plaintext keys from localStorage
  if (typeof window !== "undefined") {
    localStorage.removeItem("alphavault-encryption-key");
  }
}

/**
 * Get the current in-memory key pair.
 * Returns null if wallet hasn't signed yet.
 */
export async function getLocalKeyPair(): Promise<{
  privateKey: string;
  publicKey: string;
}> {
  if (cachedKeyPair) return cachedKeyPair;
  // Fallback: generate ephemeral key pair (not persisted)
  return { privateKey: "", publicKey: "" };
}

/**
 * Clear the cached key pair on wallet disconnect.
 */
export function clearKeyPair(): void {
  cachedKeyPair = null;
}

