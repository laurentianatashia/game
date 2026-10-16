"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface Settings {
  brandName: string;
  threadsHandle: string;
  toneOfVoice: string;
  disclosureTag: string;
  bannedKeywords: string[];
}

export default function SettingsPage() {
  const token = useAuth((s) => s.token);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    apiFetch<Settings>("/settings", {}, token).then(setSettings);
  }, [token]);

  async function save() {
    if (!token || !settings) return;
    setSaving(true);
    try {
      const updated = await apiFetch<Settings>(
        "/settings",
        { method: "PATCH", body: JSON.stringify(settings) },
        token
      );
      setSettings(updated);
      alert("Settings saved");
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Brand Settings</h1>
      <div className="bg-white rounded-lg p-6 border border-gray-200 space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-medium mb-1">Brand Name</label>
          <input
            value={settings.brandName}
            onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Threads Handle</label>
          <input
            value={settings.threadsHandle}
            onChange={(e) => setSettings({ ...settings, threadsHandle: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tone of Voice</label>
          <textarea
            value={settings.toneOfVoice}
            onChange={(e) => setSettings({ ...settings, toneOfVoice: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
            rows={3}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Disclosure Tag</label>
          <input
            value={settings.disclosureTag}
            onChange={(e) => setSettings({ ...settings, disclosureTag: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="bg-brand text-white px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
