import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MirTech — Вживана техніка преміум класу",
  description: "MirTech — магазин вживаної техніки в Україні. MacBook, ноутбуки та аксесуари за найкращими цінами.",
  keywords: ["MirTech", "MacBook", "вживана техніка", "ноутбуки", "Україна", "Apple"],
  authors: [{ name: "MirTech" }],
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "MirTech — Вживана техніка преміум класу",
    description: "Магазин вживаної техніки в Україні. MacBook, ноутбуки та аксесуари.",
    siteName: "MirTech",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
