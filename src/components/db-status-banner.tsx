"use client";
import { useDb } from "./db-provider";

export function DbStatusBanner() {
  const { db } = useDb();
  if (db.status === "ok") return null;

  const isDown = db.status === "down";

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        background: isDown ? "#fef2f2" : "#fef3c7",
        color: isDown ? "#991b1b" : "#92400e",
        padding: "10px 20px",
        fontSize: 14,
        fontWeight: 600,
        zIndex: 1000,
        textAlign: "center",
        borderBottom: `1px solid ${isDown ? "#fecaca" : "#fcd34d"}`,
        boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
      }}
    >
      {isDown
        ? `Database is temporarily unavailable. ${db.message || "Please try again in a moment."}`
        : `Database is waking up… ${db.message || "Please wait a few seconds."}`}
    </div>
  );
}
