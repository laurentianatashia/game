"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface ComplianceEvent {
  id: string;
  type: string;
  actor: string;
  target: string | null;
  createdAt: string;
}

export default function CompliancePage() {
  const token = useAuth((s) => s.token);
  const [events, setEvents] = useState<ComplianceEvent[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!token) return;
    const url = filter ? `/compliance/events?type=${filter}` : "/compliance/events";
    apiFetch<{ events: ComplianceEvent[] }>(url, {}, token).then((d) => setEvents(d.events));
  }, [token, filter]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Compliance Log</h1>
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <div className="mb-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">All types</option>
            <option value="settings_changed">Settings Changed</option>
            <option value="kill_switch_activated">Kill Switch</option>
            <option value="auto_post">Auto Post</option>
            <option value="manual_post">Manual Post</option>
          </select>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2">Time</th>
              <th className="text-left p-2">Type</th>
              <th className="text-left p-2">Actor</th>
              <th className="text-left p-2">Target</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="p-2 text-gray-600">{new Date(e.createdAt).toLocaleString()}</td>
                <td className="p-2 font-mono text-xs">{e.type}</td>
                <td className="p-2 text-xs">{e.actor}</td>
                <td className="p-2 text-xs text-gray-500">{e.target ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
