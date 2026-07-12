"use client";

import { useAccount, useSwitchChain } from "wagmi";
import { ritualChain } from "@/lib/chain";

/**
 * ChainGuard - per ritual-dapp-frontend skill.
 * Blocks UI and shows "Switch to Ritual Chain" when on wrong network.
 */
export function ChainGuard({ children }: { children: React.ReactNode }) {
  const { chain, isConnected } = useAccount();
  const { switchChain, isPending } = useSwitchChain();

  if (isConnected && chain?.id !== ritualChain.id) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          gap: "1.5rem",
          padding: "2rem",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "rgba(255, 170, 0, 0.1)",
            border: "2px solid var(--accent-gold)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.5rem",
          }}
        >
          ⚠
        </div>
        <h2
          className="font-display"
          style={{ color: "var(--gray-100)", fontSize: "1.5rem" }}
        >
          Wrong Network
        </h2>
        <p
          style={{
            color: "var(--gray-400)",
            fontSize: "0.875rem",
            textAlign: "center",
            maxWidth: "400px",
          }}
        >
          AlphaVault requires Ritual Chain (ID 1979). You are currently
          connected to{" "}
          <strong style={{ color: "var(--gray-200)" }}>
            {chain?.name || `Chain ${chain?.id}`}
          </strong>
          .
        </p>
        <button
          onClick={() => switchChain({ chainId: ritualChain.id })}
          disabled={isPending}
          className="btn btn-primary"
          style={{
            padding: "0.75rem 2rem",
            fontSize: "0.875rem",
          }}
        >
          {isPending ? "Switching..." : "Switch to Ritual Chain"}
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
