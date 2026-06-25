import { useRef, useState } from 'react'
import { transcribeAudio } from '../api/client'

export function SttPanel() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [transcript, setTranscript] = useState('')
  const [language, setLanguage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null
    setFile(picked)
    setTranscript('')
    setLanguage('')
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return

    setLoading(true)
    setError('')

    try {
      const result = await transcribeAudio(file)
      setTranscript(result.text)
      if (result.language_code) {
        const pct =
          result.language_probability != null
            ? ` (${Math.round(result.language_probability * 100)}%)`
            : ''
        setLanguage(`${result.language_code}${pct}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transcription failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <label className="label">Audio file</label>
      <div
        className={`dropzone ${file ? 'has-file' : ''}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.mp4,.webm"
          hidden
          onChange={handleFileChange}
        />
        {file ? (
          <>
            <span className="dropzone-name">{file.name}</span>
            <span className="dropzone-hint">Click to change</span>
          </>
        ) : (
          <>
            <span className="dropzone-name">Drop or click to upload</span>
            <span className="dropzone-hint">MP3, WAV, M4A, MP4, WebM</span>
          </>
        )}
      </div>

      {error && <p className="field-error">{error}</p>}

      <button type="submit" className="btn primary" disabled={loading || !file}>
        {loading ? 'Transcribing…' : 'Transcribe'}
      </button>

      {transcript && (
        <div className="result">
          {language && <p className="result-meta">Language: {language}</p>}
          <p className="result-label">Transcript</p>
          <p className="transcript">{transcript}</p>
        </div>
      )}
    </form>
  )
}
