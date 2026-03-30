import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Social Content Automation",
  description: "Multi-platform social media content automation dashboard."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

