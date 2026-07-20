import { EVENT_TYPES, BUDGET_RANGES, AUDIENCE_SIZES, labelFor, type BookingFormValues } from "@/lib/booking-schema";

const shell = (title: string, bodyHtml: string) => `
<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#0a0908;font-family:Georgia,'Times New Roman',serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0908;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:560px;background:#121011;border:1px solid rgba(243,237,226,0.1);border-radius:4px;">
            <tr>
              <td style="padding:32px 32px 8px;">
                <p style="margin:0;letter-spacing:0.2em;font-size:13px;color:#cda45e;text-transform:uppercase;">Myssah</p>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 32px 24px;">
                <h1 style="margin:0 0 16px;font-size:22px;color:#f3ede2;font-weight:500;">${title}</h1>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;border-top:1px solid rgba(243,237,226,0.08);">
                <p style="margin:0;font-size:12px;color:#cfc6b8;">myssah.com · Booking Inquiries</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

const row = (label: string, value: string) => `
  <tr>
    <td style="padding:6px 0;font-size:13px;color:#cfc6b8;width:140px;vertical-align:top;">${label}</td>
    <td style="padding:6px 0;font-size:14px;color:#f3ede2;">${value}</td>
  </tr>`;

function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function teamNotificationEmail(data: BookingFormValues) {
  const eventDate = data.dateFlexible ? "Flexible" : (data.eventDate ?? "—");
  const rows = [
    row("Event type", escapeHtml(labelFor(EVENT_TYPES, data.eventType))),
    row("Date", escapeHtml(eventDate)),
    row("Location", escapeHtml(`${data.city}, ${data.country}`)),
    row("Venue", escapeHtml(data.venue || "—")),
    row("Budget", escapeHtml(labelFor(BUDGET_RANGES, data.budgetRange))),
    row("Audience size", escapeHtml(labelFor(AUDIENCE_SIZES, data.audienceSize))),
    row("Name", escapeHtml(data.name)),
    row("Email", escapeHtml(data.email)),
    row("Phone", escapeHtml(data.phone || "—")),
  ].join("");

  const body = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
    <p style="margin:20px 0 4px;font-size:13px;color:#cfc6b8;">Message</p>
    <p style="margin:0;font-size:14px;color:#f3ede2;white-space:pre-wrap;">${escapeHtml(data.message)}</p>
  `;

  return {
    subject: `New booking inquiry — ${labelFor(EVENT_TYPES, data.eventType)} · ${data.city}`,
    html: shell("New Booking Inquiry", body),
  };
}

export function inquirerConfirmationEmail(data: BookingFormValues) {
  const body = `
    <p style="margin:0 0 16px;font-size:15px;color:#cfc6b8;line-height:1.6;">
      Hi ${escapeHtml(data.name.split(" ")[0] || data.name)}, thank you for your interest in booking Myssah.
      We've received your inquiry and will get back to you within 2 business days with availability and a quote.
    </p>
    <p style="margin:0 0 16px;font-size:15px;color:#cfc6b8;line-height:1.6;">
      For anything urgent, reach us directly at
      <a href="tel:+14164567067" style="color:#cda45e;">+1 416-456-7067</a> or
      <a href="mailto:myssahworld@gmail.com" style="color:#cda45e;">myssahworld@gmail.com</a>.
    </p>
  `;

  return {
    subject: "We received your booking inquiry — Myssah",
    html: shell("Inquiry Received", body),
  };
}
