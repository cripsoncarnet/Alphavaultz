"use client";

import { use, useEffect, useRef } from "react";
import { useResearchStore } from "@/stores/researchStore";
import { useTokenData } from "@/hooks/useTokenData";
import { PublicTokenData } from "@/components/research/PublicTokenData";
import { NotesEditor } from "@/components/research/NotesEditor";
import { TargetManager } from "@/components/research/TargetManager";
import { ConvictionSelector } from "@/components/research/ConvictionSelector";
import { RiskAssessment } from "@/components/research/RiskAssessment";
import { TagManager } from "@/components/research/TagManager";
import { ResearchTimeline } from "@/components/research/ResearchTimeline";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ResearchPage({
  params,
}: {
  params: Promise<{ tokenId: string }>;
}) {
  const { tokenId } = use(params);
  const research = useResearchStore((s) => s.getResearch(tokenId));
  const initResearch = useResearchStore((s) => s.initResearch);
  const deleteResearch = useResearchStore((s) => s.deleteResearch);
  const { tokenData, loading, error, fetchTokenData, hasExecutor, txHash } =
    useTokenData();
  const router = useRouter();
  const isDeleting = useRef(false);

  // Init research in useEffect to avoid state updates during render
  useEffect(() => {
    if (!research && !isDeleting.current) {
      initResearch(tokenId, tokenId, tokenId);
    }
  }, [tokenId, research, initResearch]);

  const handleFetch = () => {
    fetchTokenData(tokenId);
  };

  return (
    <div
      style={{ maxWidth: "1280px", margin: "0 auto", padding: "2rem 1.5rem" }}
    >
      {/* Breadcrumb */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "1.5rem",
        }}
      >
        <Link
          href="/dashboard"
          style={{
            color: "var(--gray-500)",
            textDecoration: "none",
            fontSize: "0.875rem",
            transition: "color 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "var(--accent-green)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "var(--gray-500)")
          }
        >
          Dashboard
        </Link>
        <span style={{ color: "var(--gray-600)" }}>›</span>
        <span style={{ color: "var(--gray-300)", fontSize: "0.875rem" }} suppressHydrationWarning>
          {research?.tokenName || tokenId}
        </span>
      </div>

      {/* Page header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "2rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {research?.tokenImage && (
            <img
              src={research.tokenImage}
              alt={research.tokenName}
              style={{ width: "48px", height: "48px", borderRadius: "50%" }}
            />
          )}
          <div>
            <h1
              className="font-display"
              style={{
                fontSize: "clamp(1.5rem, 3vw, 2rem)",
                color: "var(--gray-100)",
                letterSpacing: "-0.01em",
              }}
              suppressHydrationWarning
            >
              {research?.tokenName || tokenId}
            </h1>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginTop: "0.25rem",
              }}
            >
              <span
                className="font-mono"
                style={{
                  color: "var(--gray-500)",
                  fontSize: "0.875rem",
                  textTransform: "uppercase",
                }}
              >
                {research?.tokenSymbol || tokenId}
              </span>
              <span className="badge badge-green" style={{ fontSize: "0.65rem" }}>
                🔒 Private Workspace
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            if (
              confirm(
                "Delete all research for this token? This cannot be undone."
              )
            ) {
              isDeleting.current = true;
              deleteResearch(tokenId);
              router.push("/dashboard");
            }
          }}
          className="btn btn-danger"
          style={{ fontSize: "0.75rem" }}
        >
          Delete Research
        </button>
      </div>

      <div className="divider" style={{ marginBottom: "2rem" }} />

      {/* Two-column layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 400px",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        {/* Left column - public data + research tools */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          <PublicTokenData
            data={tokenData}
            loading={loading}
            error={error}
            onFetch={handleFetch}
            hasExecutor={hasExecutor}
            txHash={txHash}
          />
          <NotesEditor tokenId={tokenId} />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem",
            }}
          >
            <TargetManager tokenId={tokenId} type="buy" />
            <TargetManager tokenId={tokenId} type="sell" />
          </div>
        </div>

        {/* Right column - assessment + metadata */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          <ConvictionSelector tokenId={tokenId} />
          <RiskAssessment tokenId={tokenId} />
          <TagManager tokenId={tokenId} />
          <ResearchTimeline tokenId={tokenId} />
        </div>
      </div>
    </div>
  );
}
