"use client";

import { useState } from "react";
import { useAccount, useBlockNumber, useBalance } from "wagmi";
import { useRitualWallet } from "@/hooks/useRitualWallet";
import { useSenderLock } from "@/hooks/useSenderLock";

export function WalletSection() {
  const { address, isConnected, chain } = useAccount();
  const { data: nativeBalance } = useBalance({ address });
  const { data: currentBlock } = useBlockNumber({ query: { refetchInterval: 5_000 } });
  const {
    balanceFormatted,
    lockUntilBlock,
    deposit,
    withdraw,
    isConfirming,
    refetchBalance,
    refetchLock,
  } = useRitualWallet();
  const { isLocked, message: lockMessage } = useSenderLock();

  const [depositAmount, setDepositAmount] = useState("0.01");
  const [lockDuration, setLockDuration] = useState("10000");
  const [withdrawAmount, setWithdrawAmount] = useState("");

  const isLockExpired =
    currentBlock && lockUntilBlock
      ? currentBlock >= (lockUntilBlock as bigint)
      : false;

  let lockTimeEstimate = "";
  if (currentBlock && lockUntilBlock && !isLockExpired) {
    // Ritual testnet blocks are roughly 0.58 seconds (~103 blocks/min)
    const blocksLeft = Number(lockUntilBlock) - Number(currentBlock);
    const totalMinutes = Math.max(1, Math.floor(blocksLeft / 103));
    
    if (totalMinutes < 60) {
      lockTimeEstimate = ` (~${totalMinutes} min)`;
    } else {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      lockTimeEstimate = ` (~${hours}h ${mins}m)`;
    }
  }

  const handleDeposit = async () => {
    try {
      await deposit(depositAmount, BigInt(lockDuration));
      refetchBalance();
      refetchLock();
    } catch (err) {
      console.error("Deposit failed:", err);
    }
  };

  const handleWithdraw = async () => {
    try {
      await withdraw(withdrawAmount);
      refetchBalance();
      refetchLock();
    } catch (err) {
      console.error("Withdraw failed:", err);
    }
  };

  if (!isConnected) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "2rem" }}>
        <p style={{ color: "var(--gray-400)" }}>Connect your wallet to manage RitualWallet</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3
        className="font-display"
        style={{ fontSize: "1.125rem", color: "var(--gray-100)", marginBottom: "1.5rem" }}
      >
        RitualWallet
      </h3>

      {/* Chain status */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "1rem",
          padding: "0.625rem 1rem",
          background: chain?.id === 1979 ? "rgba(25,209,132,0.08)" : "rgba(250,204,21,0.08)",
          border: `1px solid ${chain?.id === 1979 ? "rgba(25,209,132,0.2)" : "rgba(250,204,21,0.2)"}`,
          borderRadius: "8px",
        }}
      >
        <span
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            background: chain?.id === 1979 ? "var(--accent-green)" : "var(--accent-gold)",
          }}
        />
        <span
          style={{
            fontSize: "0.875rem",
            color: chain?.id === 1979 ? "var(--accent-green)" : "var(--accent-gold)",
          }}
        >
          {chain?.id === 1979 ? "Connected to Ritual Chain" : `Wrong chain (${chain?.name || chain?.id})`}
        </span>
      </div>

      {/* Sender lock warning */}
      {isLocked && (
        <div
          style={{
            padding: "0.625rem 1rem",
            background: "rgba(250,204,21,0.08)",
            border: "1px solid rgba(250,204,21,0.2)",
            borderRadius: "8px",
            marginBottom: "1rem",
          }}
        >
          <p style={{ color: "var(--accent-gold)", fontSize: "0.875rem" }}>
            ◌ {lockMessage}
          </p>
        </div>
      )}

      {/* Balance / Lock info */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p className="data-label">Balance</p>
          <p
            className="data-value"
            style={{
              marginTop: "0.25rem",
              color: "var(--accent-lime)",
              fontSize: "1.125rem",
            }}
          >
            {parseFloat(balanceFormatted).toFixed(4)} <span style={{ fontSize: "0.75rem" }}>RITUAL</span>
          </p>
        </div>
        <div>
          <p className="data-label">Lock Until</p>
          <p className="data-value" style={{ marginTop: "0.25rem" }}>
            Block {lockUntilBlock?.toString() ?? "-"}
            <span style={{ fontSize: "0.75rem", color: "var(--gray-500)", fontWeight: "normal", marginLeft: "0.25rem" }}>
              {lockTimeEstimate}
            </span>
          </p>
        </div>
        <div>
          <p className="data-label">Lock Status</p>
          <p style={{ marginTop: "0.25rem" }}>
            {isLockExpired ? (
              <span className="badge badge-green">Unlocked</span>
            ) : (
              <span className="badge badge-gold">Locked</span>
            )}
          </p>
        </div>
      </div>

      <div className="divider" style={{ margin: "1rem 0" }} />

      {/* Deposit */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
          <h4 style={{ color: "var(--gray-300)", fontSize: "0.875rem", fontWeight: 600 }}>
            Deposit RITUAL
          </h4>
          <span style={{ color: "var(--gray-500)", fontSize: "0.75rem" }}>
            Available to deposit: <span style={{ color: "var(--gray-300)" }}>{nativeBalance ? parseFloat(nativeBalance.formatted).toFixed(4) : "0"} RITUAL</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <input
            className="input"
            type="number"
            placeholder="Amount (RITUAL)"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            style={{ flex: "1 1 120px" }}
          />
          <input
            className="input"
            type="number"
            placeholder="Lock duration (blocks)"
            value={lockDuration}
            onChange={(e) => setLockDuration(e.target.value)}
            style={{ flex: "1 1 120px" }}
          />
          <button
            className="btn btn-primary"
            onClick={handleDeposit}
            disabled={isConfirming}
          >
            {isConfirming ? "Confirming..." : "Deposit"}
          </button>
        </div>
        <p style={{ color: "var(--gray-600)", fontSize: "0.75rem", marginTop: "0.5rem" }}>
          {isLockExpired && balanceFormatted && parseFloat(balanceFormatted) > 0
            ? "⚠️ Your lock expired. Deposit 0 RITUAL with a new duration (e.g. 10000) to relock your existing balance."
            : "Recommended: 0.01 RITUAL, 10000 blocks lock (~97 min)"}
        </p>
      </div>

      {/* Withdraw */}
      <div>
        <h4 style={{ color: "var(--gray-300)", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem" }}>
          Withdraw RITUAL
        </h4>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            className="input"
            type="number"
            placeholder="Amount (RITUAL)"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            style={{ flex: 1 }}
          />
          <button
            className="btn btn-secondary"
            onClick={handleWithdraw}
            disabled={isConfirming || !isLockExpired}
            style={{ opacity: !isLockExpired ? 0.5 : 1 }}
          >
            {isConfirming ? "Confirming..." : "Withdraw"}
          </button>
        </div>
        {!isLockExpired && (
          <p style={{ color: "var(--accent-gold)", fontSize: "0.75rem", marginTop: "0.5rem" }}>
            Funds locked - withdraw available after lock expires
          </p>
        )}
      </div>
    </div>
  );
}
