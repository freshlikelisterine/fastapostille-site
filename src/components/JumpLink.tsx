"use client";

import type { ComponentProps, MouseEvent } from "react";

/**
 * In-page link that scrolls on every tap. A plain href="#id" works without JS,
 * but does nothing on a second tap once the hash is already in the URL.
 * After scrolling, focus moves to the target so keyboard and screen reader
 * users land in the same place.
 */
export function JumpLink({ to, onClick, ...rest }: { to: string } & Omit<ComponentProps<"a">, "href">) {
  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    const target = document.getElementById(to);
    if (!target || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    history.replaceState(null, "", `#${to}`);
  }
  return <a href={`#${to}`} onClick={handleClick} {...rest} />;
}
