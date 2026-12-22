"use client";

import { useEffect, useRef } from "react";
import { EnquiryPanel } from "./EnquiryPanel";

/**
 * The Enquire form over the page: the whole screen on phones, a two-part card on wide screens.
 * A native modal dialog keeps the keyboard inside, closes on Escape or the phone's back gesture, and
 * sits above everything else, including the chat bubble.
 */
export default function EnquiryDialog({ subject, onClose }: { subject?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement;
    const html = document.documentElement;
    const { overflow, paddingRight } = html.style;
    const scrollbar = window.innerWidth - html.clientWidth;

    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-title]")?.focus({ preventScroll: true });
    html.style.overflow = "hidden";
    if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;

    return () => {
      html.style.overflow = overflow;
      html.style.paddingRight = paddingRight;
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="enquiry-title"
      onClose={onClose}
      onClick={(e) => {
        // Only the space around the card is the dialog itself.
        if (e.target === e.currentTarget) onClose();
      }}
      className="enquiry-dialog m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-night p-0 text-cream lg:m-auto lg:h-auto lg:w-[1080px] lg:max-w-[calc(100vw-48px)] lg:overflow-hidden lg:bg-transparent"
    >
      <EnquiryPanel subjectId={subject} onClose={onClose} />
    </dialog>
  );
}
