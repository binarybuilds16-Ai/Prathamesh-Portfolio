"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { contactEnquirySchema } from "@/lib/validation";
import type { z } from "zod";

type FormValues = z.infer<typeof contactEnquirySchema>;
const FALLBACK_EMAIL = "salunkheprathamesh.work@gmail.com";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [lastValues, setLastValues] = useState<FormValues | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(contactEnquirySchema),
    defaultValues: {
      name: "",
      email: "",
      organization: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setStatus("submitting");
    setServerError("");
    setLastValues(values);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setServerError(data.error || "Unable to send your message right now.");
        return;
      }
      setStatus("success");
      reset();
    } catch {
      setStatus("error");
      setServerError("Network error. Please try again or email directly.");
    }
  };

  const mailtoFallback = lastValues
    ? `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(
        lastValues.subject
      )}&body=${encodeURIComponent(
        `${lastValues.message}\n\n—\n${lastValues.name} (${lastValues.email})`
      )}`
    : `mailto:${FALLBACK_EMAIL}`;

  if (status === "success") {
    return (
      <div className="card-surface rounded-3xl p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--success)]" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-semibold text-[var(--text-primary)]">
          Message received
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Thank you for reaching out. Your enquiry has been delivered and I will
          respond as soon as possible.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-full border border-[var(--border-strong)] px-5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="card-surface space-y-5 rounded-3xl p-6 sm:p-8"
    >
      {/* Honeypot field hidden from human users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="block text-xs font-semibold text-[var(--text-primary)]">
            Full Name *
          </label>
          <input
            id="name"
            type="text"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            {...register("name")}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            placeholder="Your name"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-[var(--text-primary)]">
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            {...register("email")}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            placeholder="you@organization.com"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="organization" className="block text-xs font-semibold text-[var(--text-primary)]">
            Organization (Optional)
          </label>
          <input
            id="organization"
            type="text"
            autoComplete="organization"
            {...register("organization")}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            placeholder="Company or institution"
          />
        </div>

        <div>
          <label htmlFor="subject" className="block text-xs font-semibold text-[var(--text-primary)]">
            Subject *
          </label>
          <input
            id="subject"
            type="text"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.subject)}
            {...register("subject")}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            placeholder="Opportunity, collaboration, enquiry"
          />
          {errors.subject && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.subject.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-semibold text-[var(--text-primary)]">
          Message *
        </label>
        <textarea
          id="message"
          rows={5}
          required
          aria-required="true"
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
          className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          placeholder="Please avoid sharing confidential patient or proprietary trial data."
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {errors.message.message}
          </p>
        )}
      </div>

      {status === "error" && serverError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
        >
          <span>{serverError}</span>
          <a
            href={mailtoFallback}
            className="inline-flex items-center gap-1 font-semibold underline"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Open email draft
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--text-muted)]">
          Protected with validation, rate limiting, and spam filtering.
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-[var(--accent-on)] transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {status === "submitting" ? "Sending..." : "Send message"}
        </button>
      </div>
    </form>
  );
}
