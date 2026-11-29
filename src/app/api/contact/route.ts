import { contactEmailHtml, validateContact } from "@/lib/contact";
import { site } from "@/config/site";
import { accountsEnabled, recordEvent, saveInquiry } from "@/lib/accounts/db";
import { mailEnabled, sendMail } from "@/lib/mail";
import { allow, LIMITS } from "@/lib/rateLimit";
import { notifyOwner, tgEscape } from "@/lib/telegram";

/**
 * Contact-form messages. Each one is saved to the database (shown on the owner's dashboard)
 * and, when set up, also emailed (Resend) and sent to the owner's Telegram (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID).
 * Any one of these is enough; with neither, the form answers 503 and points people to Telegram / email.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const result = validateContact(body);
  if (!result.ok) return Response.json({ ok: false, error: result.error }, { status: 400 });
  if (!(await allow(request, LIMITS.contact))) return Response.json({ ok: false, error: "too_many" }, { status: 429 });

  const d = result.data;
  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const emailed =
    mailEnabled() && to
      ? await sendMail({
          to,
          replyTo: d.email,
          subject: `New inquiry: ${d.company || d.name}${d.industry ? ` (${d.industry})` : ""}`,
          html: contactEmailHtml(d),
        })
      : false;

  const lines = [
    `<b>New inquiry</b>: ${tgEscape(d.name)}${d.company ? ` (${tgEscape(d.company)})` : ""}`,
    `${tgEscape(d.email)}${d.phone ? ` · ${tgEscape(d.phone)}` : ""}`,
    [d.need, d.industry, d.cameras, d.timeline, d.budget].filter(Boolean).map(tgEscape).join(" · "),
    d.source ? `From demo: ${tgEscape(d.source)}` : "",
    "",
    tgEscape(d.message.slice(0, 1500)),
  ];
  const telegrammed = await notifyOwner(lines.filter((l, i) => l || i === 4).join("\n"));

  let saved = false;
  if (accountsEnabled()) {
    try {
      await saveInquiry(d, emailed);
      saved = true;
      await recordEvent({ type: "contact", path: "/contact", demo: d.source }).catch(() => undefined);
    } catch (e) {
      console.error("[contact] could not save inquiry", e);
    }
  }

  if (!emailed && !saved && !telegrammed) {
    const tried = mailEnabled() && to;
    return Response.json({ ok: false, error: tried ? "send_failed" : "not_configured" }, { status: tried ? 502 : 503 });
  }
  return Response.json({ ok: true });
}
