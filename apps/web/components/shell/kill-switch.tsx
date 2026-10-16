"use client";
import { useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function KillSwitch() {
  const token = useAuth((s) => s.token);
  const [status, setStatus] = useState<{ active: boolean; reason?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function check() {
    if (!token) return;
    const res = await apiFetch<{ active: boolean; reason?: string }>(
      "/compliance/kill-switch",
      {},
      token
    );
    setStatus(res);
  }

  async function activate() {
    if (!token) return;
    const reason = prompt("Alasan aktivasi kill switch?");
    if (!reason) return;
    setLoading(true);
    try {
      await apiFetch(
        "/compliance/kill-switch/activate",
        { method: "POST", body: JSON.stringify({ reason }) },
        token
      );
      await check();
    } catch (err) {
      if (err instanceof ApiError) alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deactivate() {
    if (!token) return;
    setLoading(true);
    try {
      await apiFetch(
        "/compliance/kill-switch/deactivate",
        { method: "POST" },
        token
      );
      await check();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Kill Switch</h3>
          <p className="text-xs text-gray-500">
            Status: {status ? (status.active ? "🔴 ACTIVE" : "🟢 Inactive") : "—"}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={check} className="text-xs px-3 py-1 bg-gray-100 rounded">
            Check
          </button>
          {status?.active ? (
            <button
              onClick={deactivate}
              disabled={loading}
              className="text-xs px-3 py-1 bg-green-500 text-white rounded"
            >
              Deactivate
            </button>
          ) : (
            <button
              onClick={activate}
              disabled={loading}
              className="text-xs px-3 py-1 bg-red-500 text-white rounded"
            >
              Activate
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
