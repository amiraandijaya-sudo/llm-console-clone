import { useMemo, useState } from 'react'
import './App.css'

type Provider = {
  id: string
  name: string
  baseUrl: string
  model: string
  accent: string
  icon: string
  note: string
}

type TestResult = {
  ok: boolean
  status: number
  statusText: string
  latency: number
  body: unknown
  endpoint: string
}

const STORAGE_KEY = 'alice_llm_console_config_v1'

const providers: Provider[] = [
  { id: 'devora', name: 'Devora', baseUrl: 'https://devora.my.id/api/v1/ai', model: 'gpt-4o', accent: '#76D2DB', icon: 'D', note: 'OpenAI-compatible Devora proxy' },
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o', accent: '#10A37F', icon: 'O', note: 'Official OpenAI endpoint' },
  { id: 'gemini', name: 'Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.0-flash-exp', accent: '#8AB4F8', icon: 'G', note: 'Gemini OpenAI compatibility endpoint' },
  { id: 'fireworks', name: 'Fireworks', baseUrl: 'https://api.fireworks.ai/inference/v1', model: 'accounts/fireworks/models/llama-v3p3-70b-instruct', accent: '#FF7A1A', icon: 'F', note: 'Fireworks inference API' },
  { id: 'xai', name: 'xAI', baseUrl: 'https://api.x.ai/v1', model: 'grok-beta', accent: '#EDEDED', icon: 'X', note: 'Grok API endpoint' },
  { id: 'groq', name: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', accent: '#F55036', icon: 'Q', note: 'Groq OpenAI-compatible endpoint' },
  { id: 'anthropic', name: 'Anthropic', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-3-5-sonnet-20241022', accent: '#D4A27F', icon: 'A', note: 'Native Anthropic URL, use own proxy if needed' },
  { id: 'blink', name: 'Blink', baseUrl: 'https://core.blink.new/api/v1/ai', model: 'anthropic/claude-sonnet-4.6', accent: '#39E58C', icon: 'B', note: 'Blink AI endpoint' },
  { id: 'openrouter', name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'google/gemini-2.0-flash-001', accent: '#7C5CFF', icon: 'R', note: 'Router for many hosted models' },
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', accent: '#4D6BFE', icon: 'S', note: 'DeepSeek chat endpoint' },
]

const defaultProvider = providers[1]

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as { baseUrl: string; model: string; apiKey: string }
  } catch {
    return null
  }
}

async function parseBody(response: Response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function normalizeBaseUrl(baseUrl: string) {
  return baseUrl.trim().replace(/\/+$/, '')
}

function buildChatEndpoint(baseUrl: string) {
  const clean = normalizeBaseUrl(baseUrl)
  if (clean.endsWith('/chat/completions')) return clean
  return `${clean}/chat/completions`
}

function maskKey(key: string) {
  if (!key) return 'not set'
  if (key.length <= 10) return `${key.slice(0, 2)}••••${key.slice(-2)}`
  return `${key.slice(0, 6)}••••••••${key.slice(-4)}`
}

function App() {
  const saved = useMemo(loadSaved, [])
  const [baseUrl, setBaseUrl] = useState(saved?.baseUrl || defaultProvider.baseUrl)
  const [model, setModel] = useState(saved?.model || defaultProvider.model)
  const [apiKey, setApiKey] = useState(saved?.apiKey || '')
  const [prompt, setPrompt] = useState('Reply with one short sentence: LLM console is online.')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<TestResult | null>(null)
  const [toast, setToast] = useState('')

  const endpoint = buildChatEndpoint(baseUrl)
  const selected = providers.find((p) => p.baseUrl === baseUrl && p.model === model)

  function flash(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  function syncProvider(provider: Provider) {
    setBaseUrl(provider.baseUrl)
    setModel(provider.model)
    setResult(null)
    flash(`Loaded ${provider.name} defaults`)
  }

  function saveConfig() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ baseUrl, model, apiKey }))
    flash('Configuration saved locally')
  }

  function clearConfig() {
    localStorage.removeItem(STORAGE_KEY)
    setApiKey('')
    setResult(null)
    flash('Configuration removed')
  }

  async function copy(value: string, label: string) {
    await navigator.clipboard.writeText(value)
    flash(`${label} copied`)
  }

  async function testEndpoint() {
    if (!baseUrl.trim() || !model.trim()) return flash('Base URL and model required')
    if (!apiKey.trim()) return flash('API key required')

    setBusy(true)
    setResult(null)
    const started = performance.now()
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: model.trim(),
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 120,
          temperature: 0.2,
        }),
      })
      const body = await parseBody(response)
      setResult({
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        latency: Math.round(performance.now() - started),
        body,
        endpoint,
      })
      flash(response.ok ? 'Endpoint is working' : `Error ${response.status}`)
    } catch (error) {
      setResult({
        ok: false,
        status: 0,
        statusText: 'Network/CORS error',
        latency: Math.round(performance.now() - started),
        body: error instanceof Error ? error.message : String(error),
        endpoint,
      })
      flash('Network/CORS error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="console-shell">
      <div className="bg-grid" />
      <header className="hero-card">
        <nav className="crumbs"><span>DASHBOARD</span><b>/</b><span>LLM CONSOLE</span></nav>
        <div className="hero-row">
          <div className="hero-icon">⌁</div>
          <div>
            <p className="eyebrow">OpenAI-Compatible Endpoint Tester</p>
            <h1>LLM <span>Console</span></h1>
            <p className="subtitle">Clone UI Devora-style. Endpoint structure fleksibel: pakai default tiap provider atau custom base URL sendiri.</p>
          </div>
          <div className="status-pill"><i /> Local Config</div>
        </div>
      </header>

      <section className="panel provider-panel">
        <div className="panel-title">
          <div><p>Quick Sync Provider</p><small>Pilih default endpoint + model</small></div>
          <button className="ghost" onClick={() => copy(JSON.stringify(providers, null, 2), 'Provider list')}>Copy JSON</button>
        </div>
        <div className="providers">
          {providers.map((provider) => (
            <button key={provider.id} className={`provider ${selected?.id === provider.id ? 'active' : ''}`} onClick={() => syncProvider(provider)} style={{ '--accent': provider.accent } as React.CSSProperties}>
              <span className="provider-icon">{provider.icon}</span>
              <span><b>{provider.name}</b><small>{provider.model}</small></span>
            </button>
          ))}
        </div>
      </section>

      <section className="content-grid">
        <div className="panel form-panel">
          <div className="panel-title"><div><p>Endpoint Data</p><small>Base URL otomatis ditambah /chat/completions saat test</small></div></div>
          <label>Base URL<input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1" /></label>
          <label>Model ID<input value={model} onChange={(e) => setModel(e.target.value)} placeholder="gpt-4o, llama-3.3-70b-versatile, etc." /></label>
          <label>API Key<div className="secret-row"><input value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..." type="password" /><button onClick={() => copy(apiKey, 'API key')}>Copy</button></div><small>Masked: {maskKey(apiKey)}</small></label>
          <label>Prompt<textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} /></label>
          <div className="button-row">
            <button className="primary" disabled={busy} onClick={testEndpoint}>{busy ? 'Testing...' : 'Test Endpoint'}</button>
            <button onClick={saveConfig}>Save Local</button>
            <button onClick={clearConfig}>Remove</button>
          </div>
        </div>

        <aside className="panel result-panel">
          <div className="panel-title">
            <div><p>Runtime Preview</p><small>{selected?.note || 'Custom provider'}</small></div>
            <span className={`code-badge ${result?.ok ? 'ok' : result ? 'bad' : ''}`}>{result ? result.status || 'ERR' : 'IDLE'}</span>
          </div>
          <div className="kv"><span>Chat endpoint</span><code>{endpoint}</code><button onClick={() => copy(endpoint, 'Endpoint')}>Copy</button></div>
          <div className="kv"><span>Authorization</span><code>Bearer {maskKey(apiKey)}</code></div>
          <div className="kv"><span>Payload</span><code>{`{ model: "${model}", messages: [...] }`}</code></div>
          {result ? (
            <pre className="result-json">{JSON.stringify(result, null, 2)}</pre>
          ) : (
            <div className="empty-state"><b>No test yet</b><p>Isi API key lalu tekan Test Endpoint.</p></div>
          )}
        </aside>
      </section>
      {toast && <div className="toast">{toast}</div>}
    </main>
  )
}

export default App
