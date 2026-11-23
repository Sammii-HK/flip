import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Flip: feature flags and A/B experiments",
  description:
    "Feature flags and A/B experiments with deterministic assignment and clear results.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB">
      <body className="antialiased">{children}</body>
    </html>
  );
}
