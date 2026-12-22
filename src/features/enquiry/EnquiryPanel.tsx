"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/config/site";
import { IMG } from "@/data/content";
import { CowrieMark } from "@/components/brand/CowrieMark";
import { ConceptLabel, PhotoCredit } from "@/components/film/Film";
import { pill, pillStyles } from "@/components/ui/EnquireButton";
import { EnquiryForm } from "./EnquiryForm";
import { readSubject, type Subject } from "./subject";

type Props = {
  subjectId?: string;
  /** Set when the form is open over a page. Without it, the panel is a page of its own. */
  onClose?: () => void;
};

type Sent = { name: string; email: string };

/** The Enquire form and what it is about. On wide screens the piece sits beside the form. */
export function EnquiryPanel({ subjectId, onClose }: Props) {
  const subject = useMemo(() => readSubject(subjectId), [subjectId]);
  const art = useBeadArt(subject);
  const [sent, setSent] = useState<Sent | null>(null);
  const Title = onClose ? "h2" : "h1";

  return (
    <div className="flex min-h-[100dvh] flex-col bg-night text-cream lg:h-[min(720px,calc(100dvh-48px))] lg:min-h-0 lg:flex-row lg:overflow-hidden lg:[clip-path:polygon(14px_0,calc(100%-14px)_0,100%_14px,100%_calc(100%-14px),calc(100%-14px)_100%,14px_100%,0_calc(100%-14px),0_14px)]">
      <aside className="relative hidden w-[400px] shrink-0 flex-col justify-end overflow-hidden bg-espresso lg:flex">
        <Beside subject={subject} art={art} sent={Boolean(sent)} onClose={onClose} />
      </aside>

      {sent ? (
        <Thanks sent={sent} subject={subject} art={art} Title={Title} onClose={onClose} />
      ) : (
        <div className="relative flex min-w-0 flex-1 flex-col lg:overflow-y-auto lg:bg-cream">
          <div className="px-5 pt-3.5 pb-6 sm:mx-auto sm:w-full sm:max-w-[600px] lg:mx-0 lg:max-w-none lg:px-12 lg:pt-11 lg:pb-0">
            <div className="-mr-2.5 flex items-center justify-between lg:absolute lg:top-5 lg:right-5 lg:mr-0">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted lg:hidden">Enquire</span>
              <Close onClose={onClose} className="text-cream lg:text-espresso" />
            </div>
            <Title
              id="enquiry-title"
              data-title
              tabIndex={-1}
              className="m-0 mt-2.5 max-w-[7em] font-display soft text-[44px] leading-none font-semibold tracking-[-0.02em] text-cream outline-none lg:mt-0 lg:max-w-none lg:text-[42px] lg:text-espresso"
            >
              Tell us about your day.
            </Title>
            {subject && (
              <div className="mt-6 lg:hidden">
                <Card subject={subject} art={art} label="You’re asking about">
                  <Change subject={subject} onClose={onClose} />
                </Card>
              </div>
            )}
          </div>
          <div
            // On a page of its own, leave room at the end for the chat bubble.
            className={`grow bg-cream px-5 pt-7 text-espresso [clip-path:polygon(14px_0,calc(100%-14px)_0,100%_14px,100%_100%,0_100%,0_14px)] lg:bg-transparent lg:px-12 lg:pt-7 lg:pb-9 lg:[clip-path:none] ${onClose ? "pb-10" : "pb-28"}`}
          >
            <div className="sm:mx-auto sm:max-w-[560px] lg:mx-0 lg:max-w-none">
              <EnquiryForm subject={subject} onSent={setSent} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Draws the crown and neck piece of a built set or a look, in the site's own bead art. */
function useBeadArt(subject: Subject | null) {
  const head = subject?.art.head;
  const neck = subject?.art.neck;
  const [urls, setUrls] = useState<{ head: string; neck: string }>({ head: "", neck: "" });
  useEffect(() => {
    if (!head && !neck) return;
    let live = true;
    import("@/features/regalia-builder/art").then(({ artUrl }) => {
      if (live) setUrls({ head: head ? artUrl(head) : "", neck: neck ? artUrl(neck) : "" });
    });
    return () => {
      live = false;
    };
  }, [head, neck]);
  return urls;
}

type Art = ReturnType<typeof useBeadArt>;

function Close({ onClose, className }: { onClose?: () => void; className: string }) {
  const icon = (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
  const style = `inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 ${className}`;
  return onClose ? (
    <button type="button" onClick={onClose} aria-label="Close" className={style}>
      {icon}
    </button>
  ) : (
    <Link href="/" aria-label="Back to the site" className={style}>
      {icon}
    </Link>
  );
}

/** Back to where the piece was chosen. Over a page, that is the page underneath. */
function Change({ subject, onClose }: { subject: Subject; onClose?: () => void }) {
  const style =
    "-my-1.5 inline-flex h-11 cursor-pointer items-center border-0 bg-transparent p-0 font-sans text-[15px] font-semibold text-coral-soft underline underline-offset-4 hover:text-cream";
  return onClose ? (
    <button type="button" onClick={onClose} className={style}>
      Change
    </button>
  ) : (
    <Link href={subject.backHref} className={style}>
      Change
    </Link>
  );
}

const small = "text-[11px] font-medium uppercase tracking-[0.18em]";

/** The piece, as a small card above the form on phones. */
function Card({ subject, art, label, children }: { subject: Subject; art: Art; label: string; children?: React.ReactNode }) {
  const hasArt = Boolean(subject.art.head || subject.art.neck);
  const tag = "absolute inset-x-1 bottom-1 rounded-lg bg-night/80 px-1.5 py-0.5 text-center text-[10px] leading-snug font-medium text-cream";
  return (
    <div className="notch flex items-center gap-3.5 bg-espresso p-3.5 text-left">
      {subject.image && (
        <span className="relative h-[136px] w-[88px] shrink-0 overflow-hidden rounded-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={subject.image.src} alt={subject.image.alt} className="h-full w-full object-cover" style={{ objectPosition: subject.image.focus }} />
          <span className={tag}>{subject.image.credit ? `Photo · ${subject.image.credit}` : "Concept image"}</span>
        </span>
      )}
      {hasArt && (
        <span className="relative flex h-[136px] w-[88px] shrink-0 flex-col items-center overflow-hidden rounded-xl bg-night pt-3">
          <span className="flex h-[46px] items-end">{art.head && <Bead src={art.head} className="h-[46px] w-[56px] shrink-0" />}</span>
          <span className="flex h-[62px]">{art.neck && <Bead src={art.neck} className="h-[62px] w-[120px] shrink-0" />}</span>
          <span className={tag}>Concept design</span>
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={`${small} text-muted`}>{label}</span>
        <span className="font-display soft text-[23px] leading-[1.1] font-semibold text-cream">{subject.title}</span>
        <span className="text-sm leading-snug text-sand">{subject.detail}</span>
        {children && subject.prices.map((p) => (
          <span key={p} className="font-formal text-sm leading-snug text-gold-soft">
            {p}
          </span>
        ))}
        {children}
      </span>
    </div>
  );
}

function Bead({ src, className }: { src: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`max-w-none object-contain ${className}`} />;
}

/** The piece on the left of the form on wide screens, or the shop itself when nothing was chosen. */
function Beside({ subject, art, sent, onClose }: { subject: Subject | null; art: Art; sent: boolean; onClose?: () => void }) {
  const label = sent ? "You asked about" : "You’re asking about";
  const { area, city } = site.location;

  if (subject && !subject.image) {
    return (
      <>
        <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_55%,rgba(210,120,60,0.3),transparent_68%)] px-9 pt-14 pb-4">
          <ConceptLabel className="top-7 left-7" />
          {art.head && <Bead src={art.head} className="min-h-0 w-[164px]" />}
          {art.neck && <Bead src={art.neck} className="min-h-0 w-[280px]" />}
        </div>
        <div className="flex flex-col gap-2.5 px-9 pb-10">
          <span className={`${small} text-sand`}>{label}</span>
          <p className="m-0 font-display soft text-[32px] leading-[1.05] font-semibold">{subject.title}</p>
          {subject.rows.length ? (
            <ul className="m-0 list-none p-0">
              {subject.rows.map((r, i) => (
                <li key={i} className={`flex justify-between gap-4 border-b border-saoky text-[15px] ${subject.rows.length > 4 ? "py-1.5" : "py-2.5"}`}>
                  <span>{r.name}</span>
                  <span className="shrink-0 font-formal text-sm text-gold-soft">{r.price}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-base leading-normal text-sand">{subject.detail}</p>
          )}
          <div className="flex items-center justify-between gap-4">
            {subject.prices.map((p) => (
              <span key={p} className="font-formal text-[17px] text-gold-soft">
                {p}
              </span>
            ))}
            {!sent && <Change subject={subject} onClose={onClose} />}
          </div>
        </div>
      </>
    );
  }

  const image = subject?.image ?? { src: IMG.heroPortrait, alt: "", focus: "52% 30%", credit: undefined };
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: image.focus }} />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(28,20,17,0.95)_0%,rgba(28,20,17,0.75)_26%,rgba(28,20,17,0)_56%)]" />
      {image.credit ? <PhotoCredit credit={image.credit} className="top-7 left-7" /> : <ConceptLabel className="top-7 left-7" />}
      {subject ? (
        <div className="relative flex flex-col items-start gap-2.5 px-9 pb-10">
          <span className={`${small} text-sand`}>{label}</span>
          <p className="m-0 font-display soft text-[44px] leading-none font-semibold tracking-[-0.02em]">{subject.title}</p>
          <p className="m-0 text-base leading-normal text-sand">{subject.detail}</p>
          <p className="m-0 flex flex-col font-formal text-base leading-normal text-gold-soft">
            {subject.prices.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </p>
          {!sent && <Change subject={subject} onClose={onClose} />}
        </div>
      ) : (
        <div className="relative flex flex-col gap-2.5 px-9 pb-10">
          <p className="m-0 font-display soft text-[32px] leading-[1.08] font-semibold tracking-[-0.01em]">
            Coral beads and traditional attire
          </p>
          <p className="m-0 text-base leading-relaxed text-sand">
            {area}, {city}
            <br />
            {site.hours}
            <br />
            {site.shipping}
          </p>
        </div>
      )}
    </>
  );
}

function Thanks({
  sent,
  subject,
  art,
  Title,
  onClose,
}: {
  sent: Sent;
  subject: Subject | null;
  art: Art;
  Title: "h1" | "h2";
  onClose?: () => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  const back = `${pill} ${pillStyles.cream} !h-14 cursor-pointer border-0 font-sans`;

  return (
    <div className="relative flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
      <div className="flex justify-end px-2.5 pt-3.5 lg:absolute lg:top-1.5 lg:right-2.5 lg:p-0">
        <Close onClose={onClose} className="text-cream" />
      </div>
      <div className="flex grow flex-col items-center justify-center gap-6 px-5 pt-2 pb-[72px] text-center lg:py-10">
        <CowrieMark variant="pattern" size={72} color="#e6d2b0" patternColor="#5a3826" />
        <div className="flex flex-col items-center gap-3.5">
          <Title
            ref={title}
            id="enquiry-title"
            tabIndex={-1}
            className="m-0 font-display soft text-[44px] leading-none font-semibold tracking-[-0.02em] break-words outline-none lg:text-[52px]"
          >
            Thank you,
            <br />
            {sent.name}.
          </Title>
          <p className="m-0 max-w-[300px] text-[17px] leading-relaxed break-words text-sand">
            We have your enquiry. A member of our team will reply to {sent.email}.
          </p>
        </div>
        {subject && (
          <div className="w-full max-w-[420px] lg:hidden">
            <Card subject={subject} art={art} label="You asked about" />
          </div>
        )}
        <p className="m-0 max-w-[300px] text-[15px] leading-normal text-muted">
          Only our workshop confirms when a custom set will be ready.
        </p>
        {onClose ? (
          <button type="button" onClick={onClose} className={back}>
            Back to Taoué
          </button>
        ) : (
          <Link href="/" className={back}>
            Back to Taoué
          </Link>
        )}
      </div>
    </div>
  );
}
