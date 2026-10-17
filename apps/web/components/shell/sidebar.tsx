"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/koc", label: "KOC Network" },
  { href: "/dashboard/briefs", label: "Briefs" },
  { href: "/dashboard/approvals", label: "Approvals" },
  { href: "/dashboard/my-drafts", label: "My Drafts" },
  { href: "/dashboard/settings", label: "Settings" },
  { href: "/dashboard/compliance", label: "Compliance" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-60 bg-white border-r border-gray-200 p-4">
      <h2 className="text-xl font-bold text-brand mb-6 px-2">Threadwave</h2>
      <nav className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-3 py-2 rounded-lg text-sm ${
                active ? "bg-brand text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
