import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";

export const metadata: Metadata = {
  title: "BidBazaar — Marketplace & Service Exchange",
  description:
    "One platform to buy products and hire professionals. Tell us what you need — sellers and pros come to you with offers and bids.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 py-10 text-center text-sm text-slate-400">
          BidBazaar · Open-source marketplace &amp; service exchange · Built with
          Next.js, Prisma &amp; Tesseract
        </footer>
      </body>
    </html>
  );
}
