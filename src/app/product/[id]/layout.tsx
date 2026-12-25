import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Товар",
  description: "Купити вживаний MacBook та ноутбуки в Україні за найкращими цінами з гарантією від MirTech.",
  openGraph: {
    title: "MirTech — Товар",
    description: "Вживана техніка преміум класу з гарантією",
  },
};

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
