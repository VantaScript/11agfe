import { useState } from 'react'
import { runRoundtrip } from '../api/client'

export function RoundtripPanel() {
  const [text, setText] = useState('The quick brown fox jumps over the lazy dog.')
  const [original, setOriginal] = useState('')
  const [transcript, setTranscript] = useState('')
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [matches, setMatches] = useState<boolean | null>(null)
  const [language, setLanguage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return

    setLoading(true)
    setError('')
    if (audioUrl?.startsWith('blob:')) URL.revokeObjectURL(audioUrl)

    try {
      const result = await runRoundtrip(text.trim())
      setOriginal(result.original)
      setTranscript(result.transcript)
      setMatches(result.matches)
      setAudioUrl(result.audio_url)
      if (result.language_code) {
        const pct =
          result.language_probability != null
            ? ` (${Math.round(result.language_probability * 100)}%)`
            : ''
        setLanguage(`${result.language_code}${pct}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Roundtrip failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <label className="label" htmlFor="rt-text">
        Text for roundtrip test
      </label>
      <textarea
        id="rt-text"
        className="textarea"
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Text will be spoken, then transcribed back…"
      />

      {error && <p className="field-error">{error}</p>}

      <button type="submit" className="btn primary" disabled={loading || !text.trim()}>
        {loading ? 'Running…' : 'Run roundtrip'}
      </button>

      {original && (
        <div className="result">
          {language && <p className="result-meta">Language: {language}</p>}

          <div className="compare">
            <div>
              <p className="result-label">Original</p>
              <p className="transcript">{original}</p>
            </div>
            <div>
              <p className="result-label">Transcript</p>
              <p className="transcript">{transcript}</p>
            </div>
          </div>

          {matches != null && (
            <span className={`badge ${matches ? 'ok' : 'warn'}`}>
              {matches ? 'Match' : 'Differs slightly'}
            </span>
          )}

          {audioUrl && (
            <>
              <p className="result-label">Generated audio</p>
              <audio controls src={audioUrl} className="audio-player" />
            </>
          )}
        </div>
      )}
    </form>
  )
}
