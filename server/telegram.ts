const TELEGRAM_CHAT = '@lucasios'

export async function notifyTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? ''
  if (!token) {
    console.info('[telegram mock]', text)
    return
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT,
      text,
      disable_web_page_preview: true,
    }),
  })

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    console.error('[telegram] send failed', response.status, body.slice(0, 200))
  }
}
