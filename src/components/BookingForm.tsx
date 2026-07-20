"use client";

import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import {
  bookingSchema,
  type BookingFormValues,
  EVENT_TYPES,
  BUDGET_RANGES,
  AUDIENCE_SIZES,
  STEP_FIELDS,
  STEP_LABELS,
} from "@/lib/booking-schema";
import { bookingCopy } from "@/content/copy";
import { CTAButton } from "@/components/ui/CTAButton";

const TOTAL_STEPS = STEP_FIELDS.length;

const DEFAULT_VALUES: BookingFormValues = {
  eventType: "" as BookingFormValues["eventType"],
  dateFlexible: false,
  eventDate: "",
  city: "",
  country: "",
  venue: "",
  budgetRange: "" as BookingFormValues["budgetRange"],
  audienceSize: "" as BookingFormValues["audienceSize"],
  name: "",
  email: "",
  phone: "",
  message: "",
  company: "",
};

type SubmitState = "idle" | "submitting" | "success" | "error";

export function BookingForm() {
  const [step, setStep] = useState(0);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onBlur",
  });

  const dateFlexible = watch("dateFlexible");
  const eventType = watch("eventType");
  const budgetRange = watch("budgetRange");
  const audienceSize = watch("audienceSize");

  async function goNext() {
    const fields = STEP_FIELDS[step];
    const valid = await trigger(fields as (keyof BookingFormValues)[]);
    if (valid) setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function onSubmit(values: BookingFormValues) {
    setSubmitState("submitting");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMessage(json.error || bookingCopy.errorBody);
        setSubmitState("error");
        return;
      }
      setSubmitState("success");
    } catch {
      setErrorMessage(bookingCopy.errorBody);
      setSubmitState("error");
    }
  }

  function retry() {
    handleSubmit(onSubmit)();
  }

  if (submitState === "success") {
    return (
      <div className="mx-auto max-w-xl text-center">
        <h2 className="font-display text-display-md text-ivory">{bookingCopy.successHeading}</h2>
        <p className="mt-4 text-ivory-dim">{bookingCopy.successBody}</p>
        <div className="mt-8">
          <CTAButton href="/">Back to Home</CTAButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <ProgressIndicator step={step} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 flex flex-col gap-6">
        {/* Honeypot — hidden from real visitors, bots tend to fill every field. */}
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor="company">Company</label>
          <input id="company" type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
        </div>

        {step === 0 && (
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-1 text-eyebrow uppercase text-ivory-dim">What kind of event?</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {EVENT_TYPES.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue("eventType", opt.value, { shouldValidate: true })}
                  className={clsx(
                    "focus-ring min-h-11 rounded-sm border px-4 py-3 text-sm transition-colors",
                    eventType === opt.value
                      ? "border-gold bg-gold/10 text-gold-bright"
                      : "border-ivory/20 text-ivory-dim hover:border-ivory/40",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <FieldError message={errors.eventType?.message} />
          </fieldset>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-5">
            <div>
              <label className="flex min-h-11 items-center gap-2 text-sm text-ivory-dim">
                <input type="checkbox" className="h-4 w-4 accent-gold" {...register("dateFlexible")} />
                My date is flexible
              </label>
            </div>
            {!dateFlexible && (
              <TextField
                label="Event date"
                type="date"
                error={errors.eventDate?.message}
                registration={register("eventDate")}
              />
            )}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <TextField label="City" error={errors.city?.message} registration={register("city")} />
              <TextField label="Country" error={errors.country?.message} registration={register("country")} />
            </div>
            <TextField
              label="Venue (optional)"
              error={errors.venue?.message}
              registration={register("venue")}
            />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-8">
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-eyebrow uppercase text-ivory-dim">Budget range</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {BUDGET_RANGES.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setValue("budgetRange", opt.value, { shouldValidate: true })}
                    className={clsx(
                      "focus-ring min-h-11 rounded-sm border px-3 py-3 text-sm transition-colors",
                      budgetRange === opt.value
                        ? "border-gold bg-gold/10 text-gold-bright"
                        : "border-ivory/20 text-ivory-dim hover:border-ivory/40",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <FieldError message={errors.budgetRange?.message} />
            </fieldset>

            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-eyebrow uppercase text-ivory-dim">Audience size</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {AUDIENCE_SIZES.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setValue("audienceSize", opt.value, { shouldValidate: true })}
                    className={clsx(
                      "focus-ring min-h-11 rounded-sm border px-3 py-3 text-sm transition-colors",
                      audienceSize === opt.value
                        ? "border-gold bg-gold/10 text-gold-bright"
                        : "border-ivory/20 text-ivory-dim hover:border-ivory/40",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <FieldError message={errors.audienceSize?.message} />
            </fieldset>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-5">
            <TextField label="Full name" error={errors.name?.message} registration={register("name")} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <TextField
                label="Email"
                type="email"
                error={errors.email?.message}
                registration={register("email")}
              />
              <TextField
                label="Phone (optional)"
                type="tel"
                error={errors.phone?.message}
                registration={register("phone")}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-ivory-dim" htmlFor="message">
                Tell us about your event
              </label>
              <textarea
                id="message"
                rows={4}
                className="focus-ring w-full rounded-sm border border-ivory/20 bg-void/40 px-4 py-3 text-ivory placeholder:text-ivory-dim/50"
                {...register("message")}
              />
              <FieldError message={errors.message?.message} />
            </div>
          </div>
        )}

        {submitState === "error" && (
          <div role="alert" className="rounded-sm border border-danger/50 bg-danger/10 p-4 text-sm text-ivory">
            <p className="font-medium">{bookingCopy.errorHeading}</p>
            <p className="mt-1 text-ivory-dim">{errorMessage}</p>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0}
            className="focus-ring min-h-11 rounded-full px-5 text-sm text-ivory-dim underline-offset-4 hover:text-ivory hover:underline disabled:opacity-0"
          >
            Back
          </button>

          {step < TOTAL_STEPS - 1 ? (
            <CTAButton type="button" onClick={goNext}>
              Continue
            </CTAButton>
          ) : submitState === "error" ? (
            <CTAButton type="button" onClick={retry}>
              Retry
            </CTAButton>
          ) : (
            <CTAButton type="submit" disabled={submitState === "submitting"}>
              {submitState === "submitting" ? "Sending…" : "Send Inquiry"}
            </CTAButton>
          )}
        </div>
      </form>
    </div>
  );
}

function ProgressIndicator({ step }: { step: number }) {
  return (
    <div>
      <div className="flex justify-between text-eyebrow uppercase text-ivory-dim">
        {STEP_LABELS.map((label, i) => (
          <span key={label} className={i <= step ? "text-gold-bright" : undefined}>
            {label}
          </span>
        ))}
      </div>
      <div className="mt-3 h-px w-full bg-ivory/10">
        <div
          className="h-px bg-gold transition-[width] duration-400 ease-out"
          style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
        />
      </div>
    </div>
  );
}

function TextField({
  label,
  error,
  type = "text",
  registration,
}: {
  label: string;
  error?: string;
  type?: string;
  registration: UseFormRegisterReturn;
}) {
  const id = registration.name;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-ivory-dim">
        {label}
      </label>
      <input
        id={id}
        type={type}
        className="focus-ring w-full rounded-sm border border-ivory/20 bg-void/40 px-4 py-3 text-ivory placeholder:text-ivory-dim/50"
        {...registration}
      />
      <FieldError message={error} />
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-sm text-danger">
      {message}
    </p>
  );
}
