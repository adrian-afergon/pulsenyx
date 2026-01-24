import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pulsenyx",
  description: "Exploring evolutionary architecture in web applications",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
