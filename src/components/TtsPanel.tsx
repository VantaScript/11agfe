import { useState } from 'react'
import { synthesizeSpeech } from '../api/client'

export function TtsPanel() {
  const [text, setText] = useState('Hello! Welcome to the ElevenLabs voice agent.')
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return

    setLoading(true)
    setError('')
    if (audioUrl) URL.revokeObjectURL(audioUrl)

    try {
      const url = await synthesizeSpeech(text.trim())
      setAudioUrl(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'TTS failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <label className="label" htmlFor="tts-text">
        Text to speak
      </label>
      <textarea
        id="tts-text"
        className="textarea"
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter text to convert to speech…"
      />

      {error && <p className="field-error">{error}</p>}

      <button type="submit" className="btn primary" disabled={loading || !text.trim()}>
        {loading ? 'Generating…' : 'Generate speech'}
      </button>

      {audioUrl && (
        <div className="result">
          <p className="result-label">Preview</p>
          <audio controls src={audioUrl} className="audio-player" />
        </div>
      )}
    </form>
  )
}
