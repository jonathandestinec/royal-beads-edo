"use client";

import { useEnquireLink } from "@/features/enquiry/EnquiryProvider";

type Variant = "coral" | "cream" | "brown" | "ghost";

const styles: Record<Variant, string> = {
  coral: "bg-coral text-[#fff5ec] hover:bg-[#c4432e]",
  cream: "bg-cream text-espresso hover:bg-sand",
  brown: "bg-espresso text-paper hover:bg-saoky",
  ghost: "border-[1.5px] border-muted text-cream hover:bg-cream/10",
};

type EnquireButtonProps = {
  /** What the button is about, from src/features/enquiry/subject.ts. The form shows it back to them. */
  subject?: string;
  children?: React.ReactNode;
  variant?: Variant;
  className?: string;
};

/** The main call to action. Opens the Enquire form over the page. */
export function EnquireButton({
  subject,
  children = "Enquire",
  variant = "coral",
  className = "",
}: EnquireButtonProps) {
  const link = useEnquireLink(subject);
  return (
    <a
      {...link}
      className={`${pill} ${styles[variant]} ${className}`}
    >
      {children}
    </a>
  );
}

/** Shared pill-button classes, for links that are not Enquire buttons. */
export const pill =
  "inline-flex h-[52px] items-center justify-center rounded-full px-7 text-base font-semibold no-underline transition-[transform,background-color] duration-300 ease-silk hover:-translate-y-0.5 active:scale-[0.98]";

export const pillStyles = styles;
