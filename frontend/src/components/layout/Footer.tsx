"use client";

export function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--gray-700)",
        padding: "2rem 1.5rem",
        marginTop: "auto",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ color: "var(--accent-green)", fontSize: "1rem" }}>
            ◈
          </span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "0.875rem",
              color: "var(--gray-500)",
            }}
          >
            AlphaVault
          </span>
          <span style={{ color: "var(--gray-600)", fontSize: "0.75rem" }}>
            · Built on Ritual Chain
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <span className="badge badge-green" style={{ fontSize: "0.7rem" }}>
            ◇ TEE Verified
          </span>
          <a
            href="https://explorer.ritualfoundation.org"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "var(--gray-500)",
              fontSize: "0.75rem",
              textDecoration: "none",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--accent-green)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--gray-500)")
            }
          >
            Explorer ↗
          </a>
          <span
            className="font-mono"
            style={{ color: "var(--gray-600)", fontSize: "0.7rem" }}
          >
            Chain ID: 1979
          </span>
        </div>
      </div>
    </footer>
  );
}
