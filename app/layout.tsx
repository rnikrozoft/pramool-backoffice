import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pramool Backoffice",
  description: "Admin panel for Pramool auction platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
