import { z } from "zod";

export const EVENT_TYPES = [
  { value: "wedding", label: "Wedding" },
  { value: "private", label: "Private Event" },
  { value: "corporate", label: "Corporate" },
  { value: "concert", label: "Concert / Festival" },
  { value: "other", label: "Other" },
] as const;

export const BUDGET_RANGES = [
  { value: "under-5k", label: "Under $5,000" },
  { value: "5k-10k", label: "$5,000 – $10,000" },
  { value: "10k-25k", label: "$10,000 – $25,000" },
  { value: "25k-50k", label: "$25,000 – $50,000" },
  { value: "50k-plus", label: "$50,000+" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export const AUDIENCE_SIZES = [
  { value: "under-100", label: "Under 100" },
  { value: "100-300", label: "100 – 300" },
  { value: "300-1000", label: "300 – 1,000" },
  { value: "1000-plus", label: "1,000+" },
] as const;

const eventTypeValues = EVENT_TYPES.map((o) => o.value) as [string, ...string[]];
const budgetValues = BUDGET_RANGES.map((o) => o.value) as [string, ...string[]];
const audienceValues = AUDIENCE_SIZES.map((o) => o.value) as [string, ...string[]];

export const bookingSchema = z
  .object({
    // Step 1
    eventType: z.enum(eventTypeValues, { message: "Select an event type" }),
    // Step 2
    dateFlexible: z.boolean(),
    eventDate: z.string().optional(),
    city: z.string().trim().min(1, "City is required"),
    country: z.string().trim().min(1, "Country is required"),
    venue: z.string().trim().optional(),
    // Step 3
    budgetRange: z.enum(budgetValues, { message: "Select a budget range" }),
    audienceSize: z.enum(audienceValues, { message: "Select an audience size" }),
    // Step 4
    name: z.string().trim().min(2, "Enter your full name"),
    email: z.email("Enter a valid email"),
    phone: z.string().trim().optional(),
    message: z.string().trim().min(10, "Tell us a little more about the event (min. 10 characters)"),
    // Anti-spam honeypot. Deliberately unconstrained here — if a bot fills
    // it, we want the payload to still parse so the route handler can
    // silently swallow the submission instead of leaking a distinguishing
    // validation error back to the bot.
    company: z.string().optional(),
  })
  .refine((data) => data.dateFlexible || Boolean(data.eventDate), {
    message: "Provide a date or mark it flexible",
    path: ["eventDate"],
  });

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const STEP_FIELDS = [
  ["eventType"],
  ["eventDate", "dateFlexible", "city", "country", "venue"],
  ["budgetRange", "audienceSize"],
  ["name", "email", "phone", "message"],
] as const satisfies readonly (keyof BookingFormValues)[][];

export const STEP_LABELS = ["Event", "Details", "Scale", "Contact"] as const;

export function labelFor(options: readonly { value: string; label: string }[], value: string) {
  return options.find((o) => o.value === value)?.label ?? value;
}
