"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { enquireHref } from "./subject";

const load = () => import("./EnquiryDialog");
const EnquiryDialog = dynamic(load, { ssr: false });

const Open = createContext<((subject?: string) => void) | null>(null);

/**
 * Opens the Enquire form over the current page, so a visitor keeps their place in the story, their
 * built set or their try-on. The form's code loads once the page is quiet, ready for the first tap.
 */
export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [asking, setAsking] = useState<{ subject?: string } | null>(null);
  const open = useCallback((subject?: string) => setAsking({ subject }), []);
  const close = useCallback(() => setAsking(null), []);

  useEffect(() => {
    const t = setTimeout(load, 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <Open.Provider value={open}>
      {children}
      {asking && <EnquiryDialog subject={asking.subject} onClose={close} />}
    </Open.Provider>
  );
}

/**
 * Props for a link that opens the Enquire form. It is a real link to /enquire, so opening it in a new
 * tab works too.
 */
export function useEnquireLink(subject?: string) {
  const open = useContext(Open);
  return useMemo(
    () => ({
      href: enquireHref(subject),
      onPointerDown: () => void load(),
      onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (!open || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(subject);
      },
    }),
    [open, subject],
  );
}
