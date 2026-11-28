"use client";

import { useEffect } from "react";

import { send } from "@/lib/analytics";

/**
 * One delegated click listener for the whole site (lib/analytics.ts has the
 * rules). A click on anything carrying `data-track` goes out as that event
 * with its `data-track-*` properties. An unlabelled tel:, mailto: or file
 * link still counts, as call, email or file_download without `at`.
 *
 * It listens in the capture phase, so nothing that stops propagation hides a
 * click from it. It never calls preventDefault and ignores defaultPrevented:
 * the page transition (components/layout/page-transition.tsx) takes over
 * same-origin link clicks with preventDefault and router.push, and those
 * clicks still count.
 */

const FILE = /\.(pdf|svg|png|jpe?g|webp|zip|docx?|xlsx?|csv|json)$/i;

export function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      const labelled = target.closest("[data-track]");
      if (labelled) {
        const props: Record<string, string> = {};
        for (const a of Array.from(labelled.attributes)) {
          if (a.name.startsWith("data-track-")) props[a.name.slice(11)] = a.value;
        }
        send(labelled.getAttribute("data-track") ?? "", props);
        return;
      }

      const link = target.closest("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) return send("call");
      if (href.startsWith("mailto:")) return send("email");
      let url: URL;
      try {
        url = new URL(link.href);
      } catch {
        return;
      }
      if (url.origin === window.location.origin && FILE.test(url.pathname)) {
        send("file_download", { file: url.pathname.split("/").pop() ?? "" });
      }
    };
    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
