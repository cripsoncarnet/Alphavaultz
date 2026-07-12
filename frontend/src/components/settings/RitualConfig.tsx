"use client";

import { useState, useEffect, useMemo } from "react";
import { useResearchStore } from "@/stores/researchStore";
import {
  getLocalKeyPair,
  encryptResearchData,
  decryptResearchData,
} from "@/lib/crypto";

export function RitualConfig() {
  const exportData = useResearchStore((s) => s.exportData);
  const importData = useResearchStore((s) => s.importData);
  const research = useResearchStore((s) => s.research);
  const allResearch = useMemo(() => Object.values(research), [research]);
  const [importText, setImportText] = useState("");
  const [exportedData, setExportedData] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [encryptExport, setEncryptExport] = useState(true);
  const [keyPair, setKeyPair] = useState<{
    privateKey: string;
    publicKey: string;
  } | null>(null);

  useEffect(() => {
    getLocalKeyPair().then(setKeyPair);
  }, []);

  const handleExport = async () => {
    const rawData = exportData();

    if (encryptExport && keyPair) {
      // ECIES encrypt per ritual-dapp-secrets skill (12-byte nonce)
      try {
        const encrypted = await encryptResearchData(
          keyPair.publicKey,
          JSON.parse(rawData)
        );
        setExportedData(encrypted);
        navigator.clipboard.writeText(encrypted).catch(() => {});
      } catch (err) {
        console.error("Encryption failed:", err);
        setExportedData(rawData);
        navigator.clipboard.writeText(rawData).catch(() => {});
      }
    } else {
      setExportedData(rawData);
      navigator.clipboard.writeText(rawData).catch(() => {});
    }
  };

  const handleImport = async () => {
    try {
      let dataStr = importText.trim();

      // Detect if encrypted (starts with 0x)
      if (dataStr.startsWith("0x") && keyPair) {
        // Decrypt with ECIES per ritual-dapp-secrets skill
        try {
          const decrypted = await decryptResearchData(
            keyPair.privateKey,
            dataStr
          );
          dataStr = JSON.stringify(decrypted);
        } catch {
          setImportStatus("✗ Decryption failed - wrong key or corrupted data");
          setTimeout(() => setImportStatus(null), 4000);
          return;
        }
      }

      JSON.parse(dataStr); // validate
      importData(dataStr);
      setImportStatus("✓ Import successful");
      setImportText("");
      setTimeout(() => setImportStatus(null), 3000);
    } catch {
      setImportStatus("✗ Invalid data format");
      setTimeout(() => setImportStatus(null), 3000);
    }
  };

  return (
    <div className="card">
      <h3
        className="font-display"
        style={{
          fontSize: "1.125rem",
          color: "var(--gray-100)",
          marginBottom: "1.5rem",
        }}
      >
        Data Management & TEE Encryption
      </h3>

      {/* ECIES Encryption Key Info */}
      <div
        style={{
          padding: "1rem",
          background: "rgba(25,209,132,0.06)",
          border: "1px solid rgba(25,209,132,0.15)",
          borderRadius: "8px",
          marginBottom: "1.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "0.5rem",
          }}
        >
          <span className="badge badge-green" style={{ fontSize: "0.7rem" }}>
            ◇ ECIES Encryption Active
          </span>
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--gray-500)",
            }}
          >
            12-byte nonce · Ritual TEE compatible
          </span>
        </div>
        <p
          style={{
            fontSize: "0.8rem",
            color: "var(--gray-400)",
            lineHeight: 1.6,
          }}
        >
          Your personal research data is encrypted and accessible only by your connected wallet.
          Exports are encrypted with your wallet-derived key pair - only you can decrypt them.
        </p>
        {keyPair && (
          <div style={{ marginTop: "0.75rem" }}>
            <p className="data-label" style={{ marginBottom: "0.25rem" }}>
              Your Public Key
            </p>
            <p
              className="font-mono"
              style={{
                fontSize: "0.65rem",
                color: "var(--gray-500)",
                wordBreak: "break-all",
              }}
            >
              {keyPair.publicKey.slice(0, 32)}...{keyPair.publicKey.slice(-16)}
            </p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p className="data-label">Tokens Researched</p>
          <p
            className="data-value"
            style={{
              marginTop: "0.25rem",
              color: "var(--accent-lime)",
              fontSize: "1.5rem",
            }}
          >
            {allResearch.length}
          </p>
        </div>
        <div>
          <p className="data-label">Total Notes</p>
          <p
            className="data-value"
            style={{ marginTop: "0.25rem", fontSize: "1.5rem" }}
          >
            {allResearch.filter((r) => r.notes.length > 0).length}
          </p>
        </div>
        <div>
          <p className="data-label">Total Targets</p>
          <p
            className="data-value"
            style={{ marginTop: "0.25rem", fontSize: "1.5rem" }}
          >
            {allResearch.reduce(
              (sum, r) => sum + r.buyTargets.length + r.sellTargets.length,
              0
            )}
          </p>
        </div>
      </div>

      <div className="divider" style={{ margin: "1rem 0" }} />

      {/* Export */}
      <div style={{ marginBottom: "1.5rem" }}>
        <h4
          style={{
            color: "var(--gray-300)",
            fontSize: "0.875rem",
            fontWeight: 600,
            marginBottom: "0.75rem",
          }}
        >
          Export Research Data
        </h4>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "0.75rem",
          }}
        >
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              cursor: "pointer",
              fontSize: "0.8rem",
              color: "var(--gray-400)",
            }}
          >
            <input
              type="checkbox"
              checked={encryptExport}
              onChange={(e) => setEncryptExport(e.target.checked)}
              style={{ accentColor: "var(--accent-green)" }}
            />
            ECIES encrypt export (recommended)
          </label>
          <span
            style={{
              fontSize: "0.7rem",
              color: encryptExport
                ? "var(--accent-green)"
                : "var(--accent-gold)",
            }}
          >
            {encryptExport ? "🔒 Encrypted" : "⚠ Plaintext"}
          </span>
        </div>
        <button className="btn btn-primary" onClick={handleExport}>
          {encryptExport ? "🔒 Export Encrypted" : "Export Plaintext"} & Copy
        </button>
        {exportedData && (
          <div
            style={{
              marginTop: "0.75rem",
              padding: "0.75rem",
              background: "var(--bg-surface)",
              borderRadius: "8px",
              maxHeight: "120px",
              overflow: "auto",
              border: encryptExport
                ? "1px solid rgba(25,209,132,0.15)"
                : "1px solid var(--gray-700)",
            }}
          >
            <pre
              className="font-mono"
              style={{
                fontSize: "0.7rem",
                color: "var(--gray-400)",
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
              }}
            >
              {exportedData.slice(0, 500)}
              {exportedData.length > 500 ? "..." : ""}
            </pre>
          </div>
        )}
      </div>

      <div className="divider" style={{ margin: "1rem 0" }} />

      {/* Import */}
      <div>
        <h4
          style={{
            color: "var(--gray-300)",
            fontSize: "0.875rem",
            fontWeight: 600,
            marginBottom: "0.75rem",
          }}
        >
          Import Research Data
        </h4>
        <p
          style={{
            color: "var(--gray-500)",
            fontSize: "0.8rem",
            marginBottom: "0.75rem",
          }}
        >
          Paste exported data (encrypted or plaintext JSON). Encrypted exports
          (0x...) are automatically decrypted with your wallet-derived key.
        </p>
        <textarea
          className="input"
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder="Paste exported data here (0x... for encrypted, or raw JSON)..."
          style={{ minHeight: "80px", marginBottom: "0.75rem" }}
        />
        <div
          style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
        >
          <button
            className="btn btn-danger"
            onClick={handleImport}
            disabled={!importText.trim()}
          >
            Import (Overwrites Existing)
          </button>
          {importStatus && (
            <span
              style={{
                fontSize: "0.8rem",
                color: importStatus.startsWith("✓")
                  ? "var(--accent-green)"
                  : "var(--accent-red)",
              }}
            >
              {importStatus}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
