import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./workspaces.css";
import "./companion.css";
import "./landing.css";
export const metadata: Metadata = {
  title: "Dated — Places worth your time",
  description:
    "Find your next favorite place. Save little discoveries, plan outings, and share thoughtful experiences around Metro Manila.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg?v=3", apple: "/icon-192.png?v=3" },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Dated" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#214d3d",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
