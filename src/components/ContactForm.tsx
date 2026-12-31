"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CheckCircle2, Copy, Mail } from "lucide-react";
import { contactEnquirySchema } from "@/lib/validation";
import type { z } from "zod";

type FormValues = z.infer<typeof contactEnquirySchema>;

const RECIPIENT_EMAIL = "salunkheprathamesh.work@gmail.com";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "ready">("idle");
  const [copied, setCopied] = useState(false);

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

  const onSubmit = (values: FormValues) => {
    const bodyLines = [
      `Hi Prathamesh,`,
      ``,
      values.message,
      ``,
      `—`,
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      values.organization ? `Organization: ${values.organization}` : "",
    ].filter(Boolean);

    const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      values.subject
    )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    window.location.href = mailtoUrl;
    setStatus("ready");
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(RECIPIENT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be restricted
    }
  };

  if (status === "ready") {
    return (
      <div className="card-surface rounded-3xl p-8 text-center">
        <CheckCircle2
          className="mx-auto h-10 w-10 text-[var(--success)]"
          aria-hidden="true"
        />
        <h2 className="mt-4 text-xl font-semibold text-[var(--text-primary)]">
          Email draft opened
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Your message has been prepared in your default email app addressed to{" "}
          <span className="font-medium text-[var(--text-primary)]">
            {RECIPIENT_EMAIL}
          </span>
          . If no email app opened, copy the address below.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--accent-on)] transition hover:bg-[var(--accent-hover)]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Copied email
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy email address
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              reset();
              setStatus("idle");
            }}
            className="rounded-full border border-[var(--border-strong)] px-5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
          >
            Compose another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="card-surface space-y-5 rounded-3xl p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="block text-xs font-semibold text-[var(--text-primary)]"
          >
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
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-[var(--text-primary)]"
          >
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
          <label
            htmlFor="organization"
            className="block text-xs font-semibold text-[var(--text-primary)]"
          >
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
          <label
            htmlFor="subject"
            className="block text-xs font-semibold text-[var(--text-primary)]"
          >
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
        <label
          htmlFor="message"
          className="block text-xs font-semibold text-[var(--text-primary)]"
        >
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--text-muted)]">
          Opens directly in your email app — no third-party form storage.
        </p>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-[var(--accent-on)] transition hover:bg-[var(--accent-hover)]"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          Open email draft
        </button>
      </div>
    </form>
  );
}
