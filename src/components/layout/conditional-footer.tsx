"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/footer";

/**
 * Hides the global Footer specifically on /chat so the ChatGPT-style
 * full-viewport conversation container manages its own inner scrolling
 * without outer document scroll interference.
 */
export function ConditionalFooter() {
  const pathname = usePathname();
  if (pathname === "/chat" || pathname.startsWith("/chat/")) {
    return null;
  }
  return <Footer />;
}
