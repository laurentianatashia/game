"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function DashboardPage() {
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const router = useRouter();

  useEffect(() => {
    if (!token) router.push("/login");
  }, [token, router]);

  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Overview</h1>
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
        <p className="text-xs text-gray-500 mt-1">Role: {user?.role}</p>
      </div>
    </div>
  );
}
