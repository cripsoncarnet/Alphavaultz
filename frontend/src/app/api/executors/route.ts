import { NextResponse } from "next/server";
import { createPublicClient, http, decodeAbiParameters } from "viem";
import { ritualChain } from "@/lib/chain";

/**
 * Server-side executor discovery.
 * 
 * wagmi's useReadContract can silently fail on the massive 40-executor
 * response from TEEServiceRegistry (43KB+ of ABI-encoded data).
 * This API route fetches executors server-side where there are no
 * browser response-size or CORS issues.
 */

const TEE_SERVICE_REGISTRY = "0x9644e8562cE0Fe12b4deeC4163c064A8862Bf47F";

const TEE_REGISTRY_ABI = [
  {
    inputs: [
      { name: "capability", type: "uint8" },
      { name: "checkValidity", type: "bool" },
    ],
    name: "getServicesByCapability",
    outputs: [
      {
        type: "tuple[]",
        components: [
          {
            name: "node",
            type: "tuple",
            components: [
              { name: "paymentAddress", type: "address" },
              { name: "teeAddress", type: "address" },
              { name: "teeType", type: "uint8" },
              { name: "publicKey", type: "bytes" },
              { name: "endpoint", type: "string" },
              { name: "certPubKeyHash", type: "bytes32" },
              { name: "capability", type: "uint8" },
            ],
          },
          { name: "isValid", type: "bool" },
          { name: "workloadId", type: "bytes32" },
        ],
      },
    ],
    stateMutability: "view",
    type: "function",
  },
] as const;

const client = createPublicClient({
  chain: ritualChain,
  transport: http(
    process.env.RITUAL_RPC_URL ??
      process.env.NEXT_PUBLIC_RITUAL_RPC_URL ??
      "https://rpc.ritualfoundation.org"
  ),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const capability = parseInt(searchParams.get("capability") ?? "0", 10);

  try {
    const services = await client.readContract({
      address: TEE_SERVICE_REGISTRY,
      abi: TEE_REGISTRY_ABI,
      functionName: "getServicesByCapability",
      args: [capability, true],
    });

    if (!services || services.length === 0) {
      return NextResponse.json({ executors: [], count: 0 });
    }

    // Return only what the frontend needs - not the full 43KB response
    const executors = services
      .filter((s) => s.isValid)
      .map((s) => ({
        teeAddress: s.node.teeAddress,
        publicKey: s.node.publicKey,
        teeType: Number(s.node.teeType),
        capability: Number(s.node.capability),
      }));

    return NextResponse.json({
      executors,
      count: executors.length,
      recommended: executors[0] ?? null,
    });
  } catch (error) {
    console.error("[AlphaVault] Executor discovery failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch executors", detail: String(error) },
      { status: 500 }
    );
  }
}
