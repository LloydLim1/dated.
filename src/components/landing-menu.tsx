"use client";

import Link from "next/link";
import { Ellipsis } from "lucide-react";
import { useEffect, useRef } from "react";

export default function LandingMenu() {
  const menu = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const disclosure = menu.current;
      if (disclosure?.open && event.target instanceof Node && !disclosure.contains(event.target)) {
        disclosure.open = false;
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  function close() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <details
      className="landing-menu"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !menu.current?.open) return;
        close();
        toggle.current?.focus();
      }}
    >
      <summary ref={toggle} className="landing-button landing-button-outline">Menu <Ellipsis size={18} aria-hidden="true" /></summary>
      <nav aria-label="Main menu" onClick={(event) => {
        if (event.target instanceof HTMLElement && event.target.closest("a")) close();
      }}>
        <a href="#how-it-works">How it works</a>
        <a href="#for-business">For businesses</a>
        <Link href="/explore">Explore Dated</Link>
        <Link href="/explore?auth=login">Sign in</Link>
      </nav>
    </details>
  );
}
