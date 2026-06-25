import { useEffect, useState } from 'react'
import { fetchConfig, type Config } from './api/client'
import { RoundtripPanel } from './components/RoundtripPanel'
import { SttPanel } from './components/SttPanel'
import { TtsPanel } from './components/TtsPanel'

type Tab = 'tts' | 'stt' | 'roundtrip'

const tabs: { id: Tab; label: string; desc: string }[] = [
  { id: 'tts', label: 'Text to Speech', desc: 'Type text, hear it spoken' },
  { id: 'stt', label: 'Speech to Text', desc: 'Upload audio, get a transcript' },
  { id: 'roundtrip', label: 'Roundtrip', desc: 'Speak then transcribe back' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('tts')
  const [config, setConfig] = useState<Config | null>(null)
  const [configError, setConfigError] = useState('')

  useEffect(() => {
    fetchConfig()
      .then(setConfig)
      .catch((err) => setConfigError(err instanceof Error ? err.message : 'Failed to load config'))
  }, [])

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon">◉</span>
            <div>
              <h1>Voice Agents</h1>
              <p>ElevenLabs STT & TTS</p>
            </div>
          </div>
          {config && (
            <div className="meta">
              <span>{config.tts_model}</span>
              <span className="dot">·</span>
              <span>{config.stt_model}</span>
            </div>
          )}
        </div>
      </header>

      <main className="main">
        {configError && (
          <div className="banner error">
            API unavailable — start the backend:{' '}
            <code>uvicorn api.server:app --reload --port 8787</code>
          </div>
        )}

        <nav className="tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="tab-label">{t.label}</span>
              <span className="tab-desc">{t.desc}</span>
            </button>
          ))}
        </nav>

        <section className="panel">
          {tab === 'tts' && <TtsPanel />}
          {tab === 'stt' && <SttPanel />}
          {tab === 'roundtrip' && <RoundtripPanel />}
        </section>
      </main>
    </div>
  )
}
