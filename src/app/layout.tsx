import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Flip: experiment with perspective",
  description:
    "A read-only sample of feature flags and exploratory A/B results, with explicit evidence and decision boundaries.",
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
