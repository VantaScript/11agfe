export interface Config {
  voice_id: string
  tts_model: string
  stt_model: string
}

export interface SttResult {
  text: string
  language_code: string | null
  language_probability: number | null
}

export interface RoundtripResult {
  original: string
  transcript: string
  audio_url: string
  matches: boolean
  language_code: string | null
  language_probability: number | null
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json()
    return data.detail ?? res.statusText
  } catch {
    return res.statusText
  }
}

export async function fetchConfig(): Promise<Config> {
  const res = await fetch('/api/config')
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function synthesizeSpeech(text: string): Promise<string> {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  const blob = await res.blob()
  return URL.createObjectURL(blob)
}

export async function transcribeAudio(file: File): Promise<SttResult> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/stt', { method: 'POST', body: form })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function runRoundtrip(text: string): Promise<RoundtripResult> {
  const res = await fetch('/api/roundtrip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}
