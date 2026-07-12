"use client";

import Link from "next/link";

export function HeroSection() {
  return (
    <section
      className="mesh-gradient"
      style={{
        padding: "5rem 1.5rem 4rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative elements */}
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "10%",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(25,209,132,0.06) 0%, transparent 70%)",
          filter: "blur(40px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "15%",
          width: "200px",
          height: "200px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,29,206,0.04) 0%, transparent 70%)",
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: "1280px", margin: "0 auto", position: "relative" }}>
        <div style={{ maxWidth: "680px" }}>
          {/* TEE Badge */}
          <div style={{ marginBottom: "1.5rem" }}>
            <span className="badge badge-green" style={{ fontSize: "0.75rem" }}>
              ◇ TEE-Verified Research Terminal
            </span>
          </div>

          <h1
            className="font-display"
            style={{
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              color: "var(--gray-100)",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
              marginBottom: "1.25rem",
            }}
          >
            Private Crypto
            <br />
            <span style={{ color: "var(--accent-green)" }}>Research</span>{" "}
            Terminal
          </h1>

          <p
            style={{
              fontSize: "1.125rem",
              color: "var(--gray-400)",
              lineHeight: 1.7,
              maxWidth: "520px",
              marginBottom: "2rem",
            }}
          >
            Research and track tokens with TEE-verified market data on Ritual
            Chain. Your notes, targets, and analysis stay{" "}
            <span style={{ color: "var(--accent-lime)" }}>completely private</span>.
          </p>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: "1rem", padding: "0.75rem 1.5rem" }}>
              Open Dashboard
            </Link>
            <Link href="/settings" className="btn btn-ghost" style={{ fontSize: "1rem", padding: "0.75rem 1.5rem" }}>
              Configure Wallet
            </Link>
          </div>
        </div>

        {/* Feature cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1rem",
            marginTop: "4rem",
          }}
        >
          {[
            {
              icon: "⇄",
              title: "TEE-Verified Data",
              desc: "Market data fetched inside secure enclaves via HTTP precompile",
              color: "var(--accent-green)",
            },
            {
              icon: "🔒",
              title: "Private Research",
              desc: "Notes, targets, and analysis secured through wallet-based encryption",
              color: "var(--accent-lime)",
            },
            {
              icon: "◈",
              title: "On-Chain Verifiable",
              desc: "Every data fetch is an on-chain transaction with TEE attestation",
              color: "var(--accent-pink)",
            },
            {
              icon: "⟳",
              title: "Real-Time Tracking",
              desc: "Async lifecycle state machine tracks every operation in real-time",
              color: "var(--accent-gold)",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="card"
              style={{
                borderColor: `${feature.color}20`,
                transition: "all 0.3s",
              }}
            >
              <span
                style={{
                  fontSize: "1.5rem",
                  color: feature.color,
                  display: "block",
                  marginBottom: "0.75rem",
                }}
              >
                {feature.icon}
              </span>
              <h3
                style={{
                  fontSize: "1rem",
                  color: "var(--gray-100)",
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                }}
              >
                {feature.title}
              </h3>
              <p style={{ fontSize: "0.8rem", color: "var(--gray-500)", lineHeight: 1.5 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
