export async function notifyTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? ''
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim().replace(/^['"]|['"]$/g, '') ?? ''

  // Require both secrets — never fall back to a hardcoded recipient.
  if (!token || !chatId) {
    console.info('[telegram] skipped (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID unset)')
    return
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  })

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    console.error('[telegram] send failed', response.status, body.slice(0, 200))
  }
}
