/**
 * What an Enquire button is about: an occasion, a set from the regalia builder or a look from the
 * try-on. A button carries only a short id, such as "occasion:weddings". The form and the server both
 * read the names and prices from the site's own data, so a changed link can't put words in an enquiry.
 *
 * Prices are ranges only (docs/RULES.md, C3) and nothing here shows a ready date (C1).
 */

import { occasions } from "@/data/content";
import {
  PIECES,
  SLOTS,
  partyRange,
  pieceRange,
  rangeText,
  type Look,
  type Party,
  type Piece,
  type Plan,
  type Who,
} from "@/features/regalia-builder/pieces";
import { CROWNS, NECKLACES } from "@/features/try-on/sets";

export type Subject = {
  id: string;
  title: string;
  detail: string;
  /** Price ranges, one line each. */
  prices: string[];
  /** The pieces of a built set, each with its price range. */
  rows: { name: string; price: string }[];
  image?: { src: string; alt: string; focus: string; credit?: string };
  /** Bead art to draw when there is no photo (src/features/regalia-builder/art.ts). */
  art: { head?: string; neck?: string };
  /** Where the visitor chose it. */
  backHref: string;
};

/** The page the form lives on, for links from outside the site such as the chat assistant. */
export function enquireHref(subject?: string): string {
  return subject ? `/enquire?about=${encodeURIComponent(subject)}` : "/enquire";
}

export const occasionSubject = (title: string) => `occasion:${title.toLowerCase()}`;

export const lookSubject = (necklace: string, crown: string) => `look:${necklace}:${crown}`;

export function setSubject(party: Party, looks: Record<Who, Look>, plan: Plan): string {
  const whos: Who[] = party === "couple" ? ["bride", "groom"] : [party];
  return ["set", party, plan, ...whos.map((w) => SLOTS.map((s) => looks[w][s.id]).join("."))].join(":");
}

const drawn = (art: string | undefined) => (art && art !== "none" ? art : undefined);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function readOccasion(id: string, name: string): Subject | null {
  const o = occasions.find((x) => x.title.toLowerCase() === name);
  if (!o) return null;
  return {
    id,
    title: o.title,
    detail: o.line,
    prices: o.price.split(" · ").map(capital),
    rows: [],
    image: { src: o.image, alt: o.alt, focus: o.focus, credit: o.credit },
    art: {},
    backHref: "/#occasions",
  };
}

function readLook(id: string, necklace: string, crown: string): Subject | null {
  const n = NECKLACES.find((x) => x.id === necklace);
  const c = CROWNS.find((x) => x.id === crown);
  if (!n || !c) return null;
  const names = [n, c].filter((x) => x.id !== "none").map((x) => x.name.toLowerCase());
  if (!names.length) return null;
  return {
    id,
    title: "The look you tried on",
    detail: capital(names.join(" with the ")),
    prices: [],
    rows: [],
    art: { head: drawn(c.id), neck: drawn(n.id) },
    backHref: `/try-on?crown=${c.id}&necklace=${n.id}`,
  };
}

function readSet(id: string, party: string, plan: string, picks: string[]): Subject | null {
  if (!["bride", "groom", "couple"].includes(party) || !["buy", "rent"].includes(plan)) return null;
  const whos: Who[] = party === "couple" ? ["bride", "groom"] : [party as Who];
  if (picks.length !== whos.length) return null;

  const looks = {} as Record<Who, Look>;
  const chosen = {} as Record<Who, Piece[]>;
  for (const [i, who] of whos.entries()) {
    const ids = picks[i].split(".");
    if (ids.length !== SLOTS.length) return null;
    const pieces = SLOTS.map((s, j) => PIECES[who][s.id].find((p) => p.id === ids[j]));
    if (pieces.some((p) => !p)) return null;
    chosen[who] = (pieces as Piece[]).filter((p) => p.id !== "none");
    looks[who] = Object.fromEntries(SLOTS.map((s, j) => [s.id, ids[j]])) as Look;
  }

  const list = (who: Who) => chosen[who].map((p) => p.name.toLowerCase().replace(", ", " in ")).join(", ") || "beads to be chosen with you";
  const main = whos.find((w) => looks[w].head !== "none" || looks[w].neck !== "none") ?? whos[0];
  const art = (slot: "head" | "neck") => drawn(PIECES[main][slot].find((p) => p.id === looks[main][slot])?.art);
  const total = partyRange(party as Party, looks, plan as Plan);
  return {
    id,
    title: `A ${party === "couple" ? "bride and groom" : party} set, to ${plan}`,
    detail: party === "couple" ? `Bride: ${list("bride")}. Groom: ${list("groom")}` : capital(list(whos[0])),
    prices: total[1] ? [rangeText(total)] : [],
    rows: whos.flatMap((w) =>
      chosen[w].map((p) => {
        const r = pieceRange(p, plan as Plan);
        return { name: p.name, price: r ? rangeText(r) : "" };
      }),
    ),
    art: { head: art("head"), neck: art("neck") },
    backHref: "/regalia",
  };
}

/** Reads an id back into what the visitor chose, or null when it isn't one of the site's own. */
export function readSubject(id: string | null | undefined): Subject | null {
  if (!id || id.length > 200) return null;
  const [kind, ...rest] = id.split(":");
  if (kind === "occasion" && rest.length === 1) return readOccasion(id, rest[0]);
  if (kind === "look" && rest.length === 2) return readLook(id, rest[0], rest[1]);
  if (kind === "set" && rest.length > 2) return readSet(id, rest[0], rest[1], rest.slice(2));
  return null;
}

/** The subject as one line of text, as the dashboard shows it. */
export function subjectText(s: Subject): string {
  return [`${s.title}: ${s.detail}`, ...s.prices].join(". ");
}
