/** Reading the saved enquiries for the dashboard. The feed answers only a signed-in browser. */

import type { Label } from "@/features/enquiry/enquiry";

export { LABELS, type Label } from "@/features/enquiry/enquiry";

export type Enquiry = {
  id: string;
  /** When it was sent, as an ISO time. */
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  /** YYYY-MM-DD, when the visitor gave one. */
  eventDate: string | null;
  message: string;
  /** The occasion, set or look they were asking about. */
  about: string;
  label: Label;
};

/** Newest first, as the server sorts them. */
export async function fetchEnquiries(url: string): Promise<Enquiry[]> {
  const res = await fetch(url, { cache: "no-store" });
  if (res.status === 401) {
    // Signed out (the session ran out): reloading lands on the sign-in page.
    window.location.reload();
    throw new Error("Signed out");
  }
  if (!res.ok) throw new Error("Could not reach the enquiries");
  return (await res.json()) as Enquiry[];
}

/** "j•••@gmail.com" and "•••• 6386": enough to tell people apart on a projector. */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email ? "•••" : "";
  return `${user.slice(0, 1)}•••@${domain}`;
}
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length > 4 ? `•••• ${digits.slice(-4)}` : phone ? "••••" : "";
}
