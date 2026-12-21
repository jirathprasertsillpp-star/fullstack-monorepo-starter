import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fullstack Monorepo Starter",
  description: "Generic starter template using Next.js, Fastify, PostgreSQL, Socket.IO, and Worker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
