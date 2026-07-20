import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { bookingSchema } from "@/lib/booking-schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { teamNotificationEmail, inquirerConfirmationEmail } from "@/lib/email-templates";

export const runtime = "nodejs";

const BOOKING_INBOX = process.env.BOOKING_INBOX || "myssahworld@gmail.com";
// Until myssah.com is verified in Resend, sends must use the sandbox sender.
// See README "Resend setup" for the domain verification steps.
const FROM_ADDRESS = process.env.RESEND_FROM || "Myssah Bookings <onboarding@resend.dev>";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const { allowed, retryAfterSeconds } = checkRateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
    );
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please check the form for errors.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Honeypot: real visitors never fill this field. Report success to the
  // bot without sending anything, so it can't tell it was filtered.
  if (data.company && data.company.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[api/booking] RESEND_API_KEY is not set — inquiry not sent.", { name: data.name, email: data.email });
    return NextResponse.json(
      { ok: false, error: "Booking is temporarily unavailable. Please call or email us directly." },
      { status: 503 },
    );
  }

  const resend = new Resend(apiKey);
  const team = teamNotificationEmail(data);
  const confirmation = inquirerConfirmationEmail(data);

  try {
    const teamResult = await resend.emails.send({
      from: FROM_ADDRESS,
      to: BOOKING_INBOX,
      replyTo: data.email,
      subject: team.subject,
      html: team.html,
    });

    if (teamResult.error) {
      throw new Error(teamResult.error.message);
    }

    // Confirmation email is best-effort — the inquiry itself already
    // landed in the team inbox, so a failure here shouldn't surface as a
    // client-facing error (FR-8: never fail silently on data loss, but
    // this isn't data loss).
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: data.email,
      subject: confirmation.subject,
      html: confirmation.html,
    }).catch((err) => {
      console.error("[api/booking] confirmation email failed", err);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/booking] Resend send failed", err);
    return NextResponse.json(
      { ok: false, error: "We couldn't send your inquiry. Please try again or contact us directly." },
      { status: 502 },
    );
  }
}
