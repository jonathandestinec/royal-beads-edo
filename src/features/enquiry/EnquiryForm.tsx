"use client";

import { useEffect, useRef, useState } from "react";
import { pill, pillStyles } from "@/components/ui/EnquireButton";
import { EMPTY, LIMITS, check, tidy, today, type FieldErrors, type Values } from "./enquiry";
import type { Subject } from "./subject";

/** What the visitor has typed, kept while they are on the site in case they close the form early. */
let draft: Values = EMPTY;

type Status = "ready" | "sending" | "failed";

const COUNT = ["", "One thing needs", "Two things need", "Three things need", "Four things need", "Five things need"];

export function EnquiryForm({
  subject,
  onSent,
}: {
  subject: Subject | null;
  onSent: (sent: { name: string; email: string }) => void;
}) {
  const [values, setValues] = useState<Values>(draft);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("ready");
  const [minDate, setMinDate] = useState<string>();
  const form = useRef<HTMLFormElement>(null);
  const extra = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    openedAt.current = Date.now();
    const t = setTimeout(() => setMinDate(today()), 0);
    return () => clearTimeout(t);
  }, []);

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [key]: e.target.value };
    draft = next;
    setValues(next);
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  const showErrors = (found: FieldErrors) => {
    setErrors(found);
    setStatus("ready");
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const clean = tidy(values);
    const found = check(clean, Boolean(subject));
    if (Object.keys(found).length) return showErrors(found);

    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/enquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...clean,
          about: subject?.id ?? "",
          extra: extra.current?.value ?? "",
          openMs: Date.now() - openedAt.current,
        }),
      });
      if (res.status === 422) return showErrors(((await res.json()) as { errors: FieldErrors }).errors);
      if (!res.ok) throw new Error();
      draft = EMPTY;
      onSent({ name: clean.name.split(/\s+/)[0], email: clean.email });
    } catch {
      setStatus("failed");
    }
  };

  const wrong = Object.values(errors).filter(Boolean).length;
  const field = (key: keyof Values) => ({
    id: `enquiry-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    maxLength: key === "eventDate" ? undefined : LIMITS[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `enquiry-${key}-error` : key === "eventDate" ? "enquiry-date-note" : undefined,
    className: `box-border w-full min-w-0 appearance-none rounded-2xl bg-paper px-4 font-sans text-base text-espresso placeholder:text-[#6f5644] ${
      errors[key] ? "border-2 border-maroon" : "border-[1.5px] border-taupe"
    }`,
  });

  return (
    <form ref={form} onSubmit={send} noValidate className="flex flex-col gap-5">
      {wrong > 0 && <Notice>{COUNT[wrong]} a quick look before we can send this.</Notice>}

      <div className="grid gap-5 lg:grid-cols-2">
        <Field label="Your name" id="enquiry-name" error={errors.name}>
          <Input {...field("name")} type="text" autoComplete="name" required />
        </Field>
        <Field label="Email" id="enquiry-email" error={errors.email}>
          <Input {...field("email")} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" required />
        </Field>
        <Field label="Phone or WhatsApp" id="enquiry-phone" optional>
          <Input {...field("phone")} type="tel" autoComplete="tel" inputMode="tel" />
        </Field>
        <Field label="Event date" id="enquiry-eventDate" optional error={errors.eventDate}>
          <Input {...field("eventDate")} type="date" min={minDate} />
          <p id="enquiry-date-note" className="m-0 text-sm leading-snug text-saoky">
            Only our workshop confirms when a set will be ready.
          </p>
        </Field>
      </div>

      <Field label="Your message" id="enquiry-message" optional={Boolean(subject)} error={errors.message}>
        <Area
          {...field("message")}
          required={!subject}
          placeholder={subject ? "Colours, sizes, or anything you’d like to know" : "The occasion, the look, anything you’d like to know"}
        />
      </Field>

      {/* People never see this field; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input ref={extra} type="text" name="extra" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="flex flex-col gap-3.5 pt-1 lg:pt-0">
        {status === "failed" && <Notice>That didn’t send. Everything you typed is still here, so please try again.</Notice>}
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-5">
          <button
            type="submit"
            aria-disabled={status === "sending"}
            className={`${pill} ${pillStyles.coral} !h-14 w-full shrink-0 cursor-pointer border-0 !px-8 font-sans !text-[17px] lg:w-auto ${status === "sending" ? "opacity-75" : ""}`}
          >
            {status === "sending" ? "Sending…" : status === "failed" ? "Try again" : "Send enquiry"}
          </button>
          <p className="m-0 text-center text-sm leading-snug text-saoky lg:text-left">We only use your details to answer you.</p>
        </div>
      </div>
    </form>
  );
}

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input {...props} className={`${className} h-[52px] [color-scheme:light]`} />;
}

function Area({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea {...props} className={`${className} h-28 resize-none py-3.5 leading-normal lg:h-[124px]`} />;
}

function Warn() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.4v.1" />
    </svg>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="m-0 flex items-start gap-2.5 rounded-2xl bg-sand px-4 py-3.5 text-[15px] leading-snug font-medium text-maroon">
      <span className="mt-px">
        <Warn />
      </span>
      <span>{children}</span>
    </p>
  );
}

function Field({
  label,
  id,
  optional,
  error,
  children,
}: {
  label: string;
  id: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-[15px] text-espresso">
        <span className="font-semibold">{label}</span>
        {optional && <span className="text-saoky">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="m-0 flex items-center gap-2 text-sm leading-snug font-medium text-maroon">
          <Warn />
          {error}
        </p>
      )}
    </div>
  );
}
