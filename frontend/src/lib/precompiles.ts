/**
 * HTTP Precompile Helpers - per ritual-dapp-http skill
 *
 * Encoding: 13-field HTTP request ABI
 * Decoding: envelope (bytes simmedInput, bytes actualOutput) → 5-field response
 *
 * Per ritual-dapp-http: "Async precompile results are wrapped in an envelope:
 * (bytes simmedInput, bytes actualOutput). Always decode the envelope first,
 * then decode the inner response."
 */
import { encodeAbiParameters, decodeAbiParameters, type Hex } from "viem";

// ===== HTTP Precompile Constants =====
export const HTTP_PRECOMPILE =
  "0x0000000000000000000000000000000000000801" as const;

// Per ritual-dapp-http: method codes 1-7
export const HTTP_METHOD = {
  GET: 1,
  POST: 2,
  PUT: 3,
  DELETE: 4,
  PATCH: 5,
  HEAD: 6,
  OPTIONS: 7,
} as const;

// 13-field HTTP request ABI - per ritual-dapp-http skill §2 "Request ABI"
const HTTP_REQUEST_ABI = [
  { type: "address" },   // executor - from TEEServiceRegistry.node.teeAddress
  { type: "bytes[]" },   // encryptedSecrets - ECIES-encrypted secret blobs (or [])
  { type: "uint256" },   // ttl - blocks until expiry (1–500)
  { type: "bytes[]" },   // secretSignatures - EIP-191 signatures over raw encrypted bytes (or [])
  { type: "bytes" },     // userPublicKey - for encrypted responses (or 0x)
  { type: "string" },    // url - target URL (https:// required)
  { type: "uint8" },     // method - HTTP method code (1–7)
  { type: "string[]" },  // headerKeys - request header names
  { type: "string[]" },  // headerValues - request header values (must match length)
  { type: "bytes" },     // body - request body (0x for bodyless methods)
  { type: "uint256" },   // dkmsKeyIndex - dKMS key derivation index (0 = not using)
  { type: "uint8" },     // dkmsKeyFormat - dKMS key format (0 = default)
  { type: "bool" },      // piiEnabled - independent executor-side service flag
] as const;

// 5-field HTTP response ABI - per ritual-dapp-http skill §2 "Response ABI"
const HTTP_RESPONSE_ABI = [
  { type: "uint16" },    // statusCode - HTTP status (200, 404, etc.)
  { type: "string[]" },  // headerKeys - response header names
  { type: "string[]" },  // headerValues - response header values
  { type: "bytes" },     // body - response body bytes
  { type: "string" },    // errorMessage - empty on success; set on executor/chain errors
] as const;

// Envelope ABI - per ritual-dapp-http skill §4 "Understand Async Output"
const ENVELOPE_ABI = [
  { type: "bytes" },     // simmedInput - simulation input
  { type: "bytes" },     // actualOutput - settled output (empty during simulation)
] as const;

// ===== Encode HTTP Request =====
export interface HTTPRequestParams {
  executor: `0x${string}`;
  url: string;
  method: number;
  headerKeys?: string[];
  headerValues?: string[];
  body?: Hex;
  ttl?: bigint;
  encryptedSecrets?: Hex[];
  secretSignatures?: Hex[];
  userPublicKey?: Hex;
  dkmsKeyIndex?: bigint;
  dkmsKeyFormat?: number;
  piiEnabled?: boolean;
}

export function encodeHTTPRequest(params: HTTPRequestParams): Hex {
  return encodeAbiParameters(HTTP_REQUEST_ABI, [
    params.executor,
    params.encryptedSecrets ?? [],
    params.ttl ?? 100n,
    params.secretSignatures ?? [],
    params.userPublicKey ?? "0x",
    params.url,
    params.method,
    params.headerKeys ?? [],
    params.headerValues ?? [],
    params.body ?? "0x",
    params.dkmsKeyIndex ?? 0n,
    params.dkmsKeyFormat ?? 0,
    params.piiEnabled ?? false,
  ]);
}

// ===== Decode HTTP Response =====

export type HTTPResult =
  | { mode: "simulation"; simmedInput: Hex }
  | {
      mode: "settled";
      statusCode: number;
      headerKeys: string[];
      headerValues: string[];
      body: string;
      errorMessage: string;
    };

/**
 * Decode an HTTP response from the envelope format.
 * Per ritual-dapp-http: "Always decode the envelope first, then decode the inner response."
 *
 * During eth_call simulation: actualOutput is empty (0x) - returns mode: 'simulation'
 * In a settled receipt: actualOutput contains the 5-field HTTP response - returns mode: 'settled'
 */
export function decodeHTTPEnvelope(raw: Hex): HTTPResult {
  // Ritual Testnet behavior: spcCalls[0].output is often just the direct HTTP_RESPONSE_ABI
  // without the (bytes, bytes) envelope wrapper. Let's try direct decode first.
  try {
    const [statusCode, headerKeys, headerValues, body, errorMessage] =
      decodeAbiParameters(HTTP_RESPONSE_ABI, raw);

    const bodyBytes = (body as string).startsWith("0x")
      ? Buffer.from((body as string).slice(2), "hex")
      : body;

    return {
      mode: "settled",
      statusCode: Number(statusCode),
      headerKeys: headerKeys as string[],
      headerValues: headerValues as string[],
      body: new TextDecoder().decode(bodyBytes as unknown as Uint8Array),
      errorMessage: errorMessage as string,
    };
  } catch (err1) {
    // If direct decode fails, try the legacy envelope (bytes, bytes)
    try {
      const [simmedInput, actualOutput] = decodeAbiParameters(ENVELOPE_ABI, raw);

      if ((actualOutput as Hex) === "0x") {
        return { mode: "simulation", simmedInput: simmedInput as Hex };
      }

      const [statusCode, headerKeys, headerValues, body, errorMessage] =
        decodeAbiParameters(HTTP_RESPONSE_ABI, actualOutput as Hex);

      const bodyBytes = (body as string).startsWith("0x")
        ? Buffer.from((body as string).slice(2), "hex")
        : body;

      return {
        mode: "settled",
        statusCode: Number(statusCode),
        headerKeys: headerKeys as string[],
        headerValues: headerValues as string[],
        body: new TextDecoder().decode(bodyBytes as unknown as Uint8Array),
        errorMessage: errorMessage as string,
      };
    } catch (err2) {
      // Both failed, return a debug string
      let rawString = "";
      try {
        rawString = Buffer.from(raw.slice(2), "hex").toString("utf8").replace(/\0/g, "");
      } catch {
        rawString = raw;
      }
      
      return {
        mode: "settled",
        statusCode: 500,
        headerKeys: [],
        headerValues: [],
        body: "0x",
        errorMessage: `Decode Failed. Raw string: ${rawString}`,
      };
    }
  }
}

// Legacy compatibility: decode raw 5-field response (from spcCalls output)
export interface HTTPResponse {
  statusCode: number;
  headerKeys: string[];
  headerValues: string[];
  body: string;
  errorMessage: string;
}

export function decodeHTTPResponse(output: Hex): HTTPResponse {
  const [statusCode, headerKeys, headerValues, body, errorMessage] =
    decodeAbiParameters(HTTP_RESPONSE_ABI, output);

  return {
    statusCode: Number(statusCode),
    headerKeys: headerKeys as string[],
    headerValues: headerValues as string[],
    body: new TextDecoder().decode(body as unknown as Uint8Array),
    errorMessage: errorMessage as string,
  };
}

// ===== Extract spcCalls from Receipt =====
// Per ritual-dapp-frontend skill: "spcCalls are in the receipt"
interface RitualReceipt {
  spcCalls?: Array<{ input: `0x${string}`; output: `0x${string}` }>;
}

export function extractSpcResult(
  receipt: unknown
): `0x${string}` | null {
  const spcCalls = (receipt as RitualReceipt).spcCalls;
  if (!spcCalls || spcCalls.length === 0) return null;
  return spcCalls[0].output;
}
