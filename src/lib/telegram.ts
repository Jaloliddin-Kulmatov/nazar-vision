/**
 * Messages the owner on Telegram about new leads and sign-ups.
 * Set TELEGRAM_BOT_TOKEN (from @BotFather) and TELEGRAM_CHAT_ID (your chat or a group the bot is in).
 * TELEGRAM_API_URL exists only for local tests.
 */
export const telegramEnabled = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

export const tgEscape = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

/** Sends one HTML-formatted message; returns false instead of throwing. */
export async function notifyOwner(html: string): Promise<boolean> {
  if (!telegramEnabled()) return false;
  const api = process.env.TELEGRAM_API_URL || "https://api.telegram.org";
  try {
    const res = await fetch(`${api}/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: html.slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
