"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAccount, useConnect, useDisconnect, useBalance } from "wagmi";
import { injected } from "wagmi/connectors";
import { useRitualWallet } from "@/hooks/useRitualWallet";

export function Navbar() {
  const { address, isConnected, chain } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { balanceFormatted } = useRitualWallet();
  const { data: nativeBalance } = useBalance({ address });
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const truncateAddr = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <nav
      style={{
        borderBottom: "1px solid var(--gray-700)",
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "0 1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "64px",
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            textDecoration: "none",
          }}
        >
          <span
            style={{
              fontSize: "1.5rem",
              color: "var(--accent-green)",
              fontFamily: "var(--font-display)",
            }}
          >
            ◈
          </span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.25rem",
              color: "var(--gray-100)",
              letterSpacing: "-0.01em",
            }}
          >
            AlphaVault
          </span>
        </Link>

        {/* Nav Links */}
        <div
          style={{ display: "flex", alignItems: "center", gap: "2rem" }}
        >
          <Link
            href="/"
            style={{
              color: "var(--gray-400)",
              textDecoration: "none",
              fontSize: "0.875rem",
              fontWeight: 500,
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--gray-100)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--gray-400)")
            }
          >
            Home
          </Link>
          <Link
            href="/dashboard"
            style={{
              color: "var(--gray-400)",
              textDecoration: "none",
              fontSize: "0.875rem",
              fontWeight: 500,
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--gray-100)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--gray-400)")
            }
          >
            Dashboard
          </Link>
          <Link
            href="/settings"
            style={{
              color: "var(--gray-400)",
              textDecoration: "none",
              fontSize: "0.875rem",
              fontWeight: 500,
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--gray-100)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--gray-400)")
            }
          >
            Settings
          </Link>
        </div>

        {/* Wallet */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {mounted && isConnected && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.375rem 0.75rem",
                background: "var(--bg-elevated)",
                borderRadius: "8px",
                border: "1px solid var(--gray-700)",
              }}
            >
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background:
                    chain?.id === 1979
                      ? "var(--accent-green)"
                      : "var(--accent-gold)",
                }}
              />
              <span
                className="font-mono"
                style={{
                  fontSize: "0.75rem",
                  color: "var(--gray-400)",
                }}
                title={`Native: ${nativeBalance ? parseFloat(nativeBalance.formatted).toFixed(4) : "0"} RITUAL\nDeposited for fees: ${balanceFormatted ? parseFloat(balanceFormatted).toFixed(4) : "0"} RITUAL`}
              >
                {nativeBalance
                  ? `${parseFloat(nativeBalance.formatted).toFixed(4)} RITUAL`
                  : "0 RITUAL"}
              </span>
            </div>
          )}

          {mounted && isConnected && chain?.id !== 1979 && (
            <div
              style={{
                padding: "0.25rem 0.75rem",
                background: "rgba(255, 170, 0, 0.15)",
                border: "1px solid var(--accent-gold)",
                borderRadius: "8px",
                fontSize: "0.7rem",
                color: "var(--accent-gold)",
                fontWeight: 600,
              }}
            >
              ⚠ Wrong chain - switch to Ritual (1979)
            </div>
          )}

          {mounted && isConnected ? (
            <button
              onClick={() => disconnect()}
              className="btn btn-ghost"
              style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem" }}
            >
              <span
                className="font-mono"
                style={{ fontSize: "0.75rem" }}
              >
                {truncateAddr(address!)}
              </span>
            </button>
          ) : mounted ? (
            <button
              onClick={() => connect({ connector: injected() })}
              className="btn btn-primary"
            >
              Connect Wallet
            </button>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
