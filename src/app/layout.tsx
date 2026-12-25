import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";
import { CookieConsent } from "@/components/CookieConsent";
import { BirthdayOverlay } from "@/components/BirthdayOverlay";
import LoadingBar from "@/components/LoadingBar";
import SocialProof from "@/components/SocialProof";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MirTech — Вживана техніка преміум класу | MacBook, ноутбуки в Україні",
    template: "%s | MirTech — Вживана техніка",
  },
  description:
    "MirTech — магазин вживаної техніки преміум класу в Україні. Купити MacBook, ноутбуки Apple та аксесуари за найкращими цінами. Гарантія 14 днів, доставка Новою Поштою.",
  keywords: [
    "MirTech",
    "MacBook",
    "вживана техніка",
    "ноутбуки",
    "Україна",
    "Apple",
    "купити MacBook",
    "вживаний MacBook",
    "ноутбук бу",
    "MacBook Pro бу",
    "MacBook Air бу",
    "вживані ноутбуки Київ",
    "техніка Apple Україна",
    "купити ноутбук",
    "аксесуари Apple",
  ],
  authors: [{ name: "MirTech" }],
  creator: "MirTech",
  publisher: "MirTech",
  metadataBase: new URL("https://mirtech.com.ua"),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32" },
      { url: "/logo.png", sizes: "512x512" },
    ],
    apple: "/logo.png",
  },
  openGraph: {
    title: "MirTech — Вживана техніка преміум класу",
    description:
      "Магазин вживаної техніки в Україні. MacBook, ноутбуки та аксесуари за найкращими цінами з гарантією.",
    siteName: "MirTech",
    type: "website",
    locale: "uk_UA",
    url: "https://mirtech.com.ua",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "MirTech — Вживана техніка преміум класу",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "MirTech — Вживана техніка преміум класу",
    description:
      "Магазин вживаної техніки в Україні. MacBook, ноутбуки та аксесуари.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "technology",
};

// JSON-LD structured data for organization
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MirTech",
  description: "Магазин вживаної техніки преміум класу в Україні",
  url: "https://mirtech.com.ua",
  logo: "https://mirtech.com.ua/logo.png",
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+380777007715",
      contactType: "customer service",
      availableLanguage: ["Ukrainian", "Russian"],
    },
  ],
  sameAs: [
    "https://t.me/mirtechh",
    "https://instagram.com/mirtechh",
  ],
  email: "support.mirtech@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Київ",
    addressCountry: "UA",
  },
};

// JSON-LD for local business
const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "MirTech",
  description: "Магазин вживаної техніки преміум класу. MacBook, ноутбуки Apple та аксесуари.",
  url: "https://mirtech.com.ua",
  telephone: "+380777007715",
  email: "support.mirtech@gmail.com",
  image: "https://mirtech.com.ua/logo.png",
  priceRange: "$$",
  openingHours: "Mo-Sa 10:00-19:00",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Київ",
    addressCountry: "UA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#000000" />
        <meta name="format-detection" content="telephone=yes" />
        <meta name="geo.region" content="UA" />
        <meta name="geo.placename" content="Kyiv" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider>
          <Suspense fallback={null}>
            <LoadingBar />
          </Suspense>
          {children}
          <SocialProof />
          <Toaster />
          <CookieConsent />
          <Suspense fallback={null}>
            <BirthdayOverlay />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
