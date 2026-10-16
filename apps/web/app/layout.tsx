import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Threadwave Dashboard",
  description: "KOC network + AI brand assistant",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
