// lib/claude-client.ts
// Llama a Claude desde el browser a través de /api/claude
// La API key NUNCA sale al browser.

type Message = { role: 'user' | 'assistant'; content: string }

export async function callClaude(messages: Message[], maxTokens = 4000, system?: string): Promise<string> {
  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, max_tokens: maxTokens, system }),
  })
  if (!res.ok) throw new Error('Error llamando a Claude')
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.text
}

export async function callClaudeJSON<T>(messages: Message[], maxTokens = 4000): Promise<T> {
  const text = await callClaude(messages, maxTokens)
  const clean = text.replace(/```json|```/g, '').trim()
  return JSON.parse(clean) as T
}
