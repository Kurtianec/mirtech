"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page: pathname,
        referrer: document.referrer || null,
        userAgent: navigator.userAgent || null,
      }),
    }).catch(() => {
      // Silent fail - don't disrupt UX
    });
  }, [pathname]);

  return null;
}
