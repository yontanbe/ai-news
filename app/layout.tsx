import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI News — the latest from OpenAI, Cursor, n8n and the frontier",
  description:
    "Hourly-updated feed of AI news: frontier labs, coding agents, AI products, research, and community chatter. Curated from 25+ sources.",
  openGraph: {
    title: "AI News — hourly frontier updates",
    description:
      "Latest from OpenAI, Anthropic, Google, Cursor, Lovable, Bolt, n8n, and more.",
    type: "website",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E✦%3C/text%3E%3C/svg%3E",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
