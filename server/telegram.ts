/** Prefer TELEGRAM_CHAT_ID (numeric). Fallback @lucasios only works if it resolves. */
const DEFAULT_CHAT = '@lucasios'
const BOT_HANDLE = '@decentralizeed_bot'

export async function notifyTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? ''
  if (!token) {
    console.info('[telegram mock]', text)
    return
  }

  const chatId = (process.env.TELEGRAM_CHAT_ID?.trim() || DEFAULT_CHAT).replace(/^['"]|['"]$/g, '')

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
    console.error('[telegram] send failed', response.status, body.slice(0, 400))
    if (body.includes('chat not found') || response.status === 400) {
      console.error(
        `[telegram] Tip: open ${BOT_HANDLE}, send /start, then set TELEGRAM_CHAT_ID from getUpdates (message.chat.id).`,
      )
    }
  } else {
    console.info('[telegram] sent to', chatId)
  }
}
