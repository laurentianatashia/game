import { Sidebar } from "@/components/shell/sidebar";
import { KillSwitch } from "@/components/shell/kill-switch";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 p-6">
        <div className="mb-6">
          <KillSwitch />
        </div>
        {children}
      </div>
    </div>
  );
}
