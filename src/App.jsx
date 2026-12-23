import React, { useState, useRef } from 'react'

const isEmbedded = typeof window !== 'undefined' && window.self !== window.top

// ─── CHARACTER CARD ──────────────────────────────────────────────────────────
function CharacterCard({ label, value, onChange }) {
  return (
    <div>
      <div className="sr-card-label">{label}</div>
      <input
        className="sr-input"
        placeholder="Character name..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  )
}

// ─── SCENARIO SELECTOR ───────────────────────────────────────────────────────
function ScenarioSelector({ value, onChange }) {
  const opts = [
    { id: 'universe', title: "Character's Universe", desc: "Stage fuses both characters' worlds" },
    { id: 'ninja',    title: 'Classic Ninja',         desc: 'Traditional Japanese ninja stage' },
  ]
  return (
    <div className="sr-scenario-grid">
      {opts.map(o => (
        <div
          key={o.id}
          className={`sr-scen-card${value === o.id ? ' is-active' : ''}`}
          onClick={() => onChange(o.id)}
        >
          <div className="sr-scen-title">{o.title}</div>
          <div className="sr-scen-desc">{o.desc}</div>
        </div>
      ))}
    </div>
  )
}

// ─── SAFE MODE TOGGLE ────────────────────────────────────────────────────────
function SafeModeToggle({ value, onChange }) {
  const bullets = value
    ? [
        'Character name never mentioned in the prompt',
        'Described only by iconic visual elements',
        'No reference photo needed',
        'Extra wide camera — performers appear small',
      ]
    : [
        'Character name cited directly in prompt',
        'Reference photo optional for likeness',
        'Standard audience distance camera',
        'Higher fidelity — may trigger filters',
      ]

  return (
    <div className="sr-filter-card">
      <div className="sr-filter-head">
        <div className="sr-filter-copy">
          <span className={`sr-filter-mode${value ? ' is-safe' : ''}`}>
            {value ? 'Safe Mode ON' : 'Standard Mode'}
          </span>
          <span className="sr-filter-hint">
            {value
              ? 'No character names — visual description only'
              : 'Cites character name + optional reference photo'}
          </span>
        </div>

        <div
          className={`sr-toggle${value ? ' is-safe' : ''}`}
          onClick={() => onChange(!value)}
        >
          <div className="sr-toggle-knob" />
        </div>
      </div>

      <div className="sr-filter-grid">
        {bullets.map(item => (
          <div key={item} className={`sr-filter-item${value ? ' is-safe' : ''}`}>
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── PROMPT BLOCK ────────────────────────────────────────────────────────────
function PromptBlock({ label, content, type }) {
  const [copied, setCopied] = useState(false)
  const isImage = type === 'image'

  const copy = () => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className={`sr-prompt-block${isImage ? '' : ' is-video'}`}>
      <div className="sr-prompt-head">
        <span className="sr-prompt-label">
          {isImage ? '🖼' : '🎬'} {label}
        </span>
        <button onClick={copy} className={`sr-copy-btn${copied ? ' is-copied' : ''}`}>
          {copied ? '✓ Copied' : '📋 Copy'}
        </button>
      </div>

      <div className="sr-prompt-text">{content}</div>

      {isImage ? (
        <div className="sr-image-tip">
          <span style={{ fontSize: 16 }}>💡</span>
          <span>
            Paste into <strong style={{ color: '#F5A800' }}>ChatGPT Image</strong>, then attach your two reference photos directly in the chat — one for each character.
          </span>
        </div>
      ) : (
        <div className="sr-image-tip is-video">
          <span style={{ fontSize: 16 }}>🎬</span>
          <span>
            Use in <strong style={{ color: '#F5C451' }}>Seedance</strong> or{' '}
            <strong style={{ color: '#F5C451' }}>Kling</strong> with the generated image as the starting frame.
          </span>
        </div>
      )}
    </div>
  )
}

// ─── OUTPUT PARSER ───────────────────────────────────────────────────────────
function parseOutput(text) {
  const blocks = []
  const lines  = text.split('\n')
  let current  = null

  for (const line of lines) {
    const imgMatch = line.match(/##\s*🖼\s*IMAGE PROMPT[^:]*:\s*(.+)/i)
      || line.match(/##\s*🖼\s*PROMPT DE IMAGEM[^:]*:\s*(.+)/i)
      || line.match(/##\s*🖼[^:]*:\s*(.+)/i)
    const vidMatch = line.match(/##\s*🎬\s*VIDEO PROMPT[^:]*:\s*(.+)/i)
      || line.match(/##\s*🎬\s*PROMPT DE VÍDEO[^:]*:\s*(.+)/i)
      || line.match(/##\s*🎬[^:]*:\s*(.+)/i)
    const skip = line.match(/##\s*🗺/) || line.match(/##\s*💡/)

    if (skip) {
      if (current) blocks.push(current)
      current = { type: 'skip', content: '' }
    } else if (imgMatch) {
      if (current) blocks.push(current)
      current = { type: 'image', label: imgMatch[1].trim(), content: '' }
    } else if (vidMatch) {
      if (current) blocks.push(current)
      current = { type: 'video', label: vidMatch[1].trim(), content: '' }
    } else if (current) {
      current.content += line + '\n'
    }
  }
  if (current) blocks.push(current)

  // Safety net: inject camera line in frontend if backend missed it
  const cameraLine = 'POV handheld phone from the audience, slight shake, camera tracking the action from a distance — wide shot, never zooming in, stage fully visible at all times.'
  return blocks
    .filter(b => b.type !== 'skip' && b.content.trim().length > 10)
    .map(b => {
      if (b.type === 'video') {
        const trimmed = b.content.trim()
        if (!trimmed.startsWith('POV')) {
          return { ...b, content: cameraLine + ' ' + trimmed }
        }
      }
      return b
    })
}

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [charA,    setCharA]    = useState('')
  const [charB,    setCharB]    = useState('')
  const [scenario, setScenario] = useState('universe')
  const [safeMode, setSafeMode] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [result,   setResult]   = useState(null)
  const [error,    setError]    = useState(null)
  const [rawText,  setRawText]  = useState('')
  const resultRef = useRef(null)

  const canGenerate = charA.trim() && charB.trim()

  const generate = async () => {
    if (!canGenerate) return
    setLoading(true)
    setResult(null)
    setError(null)
    setRawText('')

    try {
      const res = await fetch('/api/generate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterA: charA,
          characterB: charB,
          scenario,
          language: 'English',
          safeMode,
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)

      const text   = data.result
      const parsed = parseOutput(text)
      setRawText(text)
      setResult(parsed)

      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`sr-app${isEmbedded ? ' is-embedded' : ''}`}>

      {!isEmbedded && (
        <header className="sr-header">
          <div className="sr-badge">STAGE REVOLUTION</div>
          <h1 className="sr-title">
            Teatro Anime <span>Prompt Generator</span>
          </h1>
          <p className="sr-subtitle">
            Choose two characters, pick a stage, and get ready-to-use prompts for AI image and video.
          </p>
        </header>
      )}

      {/* ── BUILDER ── */}
      <div className="sr-builder">

        {/* 01 CHARACTERS */}
        <section className="sr-section">
          <div className="sr-section-label">01 CHARACTERS</div>
          <div className="sr-char-grid">
            <CharacterCard label="Character A (left)"  value={charA} onChange={setCharA} />
            <CharacterCard label="Character B (right)" value={charB} onChange={setCharB} />
          </div>
        </section>

        {/* 02 SCENARIO */}
        <section className="sr-section">
          <div className="sr-section-label">02 SCENARIO</div>
          <ScenarioSelector value={scenario} onChange={setScenario} />
        </section>

        {/* 03 FILTER MODE */}
        <section className="sr-section">
          <div className="sr-section-label">03 FILTER MODE</div>
          <SafeModeToggle value={safeMode} onChange={setSafeMode} />
        </section>

        {/* REFERENCE TIP — only shown in standard mode */}
        {!safeMode && (
          <div className="sr-ref-tip">
            <strong>Reference photos:</strong>{' '}
            paste the prompt into ChatGPT Image and attach both character photos (A first, B second).
          </div>
        )}

        {/* SAFE MODE TIP */}
        {safeMode && (
          <div className="sr-ref-tip is-safe">
            <strong>Safe Mode:</strong>{' '}
            no photos needed — paste the image prompt into ChatGPT Image and generate directly.
          </div>
        )}

        {/* GENERATE BUTTON */}
        <button
          onClick={generate}
          disabled={loading || !canGenerate}
          className="sr-generate"
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="sr-spinner" />
              Generating prompts...
            </span>
          ) : 'Generate Prompts'}
        </button>

        {!canGenerate && !loading && (
          <div className="sr-validation">⚠ Both character names are required</div>
        )}

        {error && (
          <div className="sr-error">⚠️ {error}</div>
        )}

        {/* RESULTS */}
        {result && result.length > 0 && (
          <div ref={resultRef} className="sr-results">
            <div className="sr-result-header">
              <div className="sr-section-label" style={{ marginBottom: 0 }}>
                ✓ PROMPTS GENERATED
                {safeMode && (
                  <span className="sr-safe-pill">🛡️ SAFE MODE</span>
                )}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(rawText)}
                className="sr-copy-all"
              >
                📋 Copy all
              </button>
            </div>

            <div className="sr-prompts">
              {result.map((block, i) => (
                <PromptBlock
                  key={i}
                  type={block.type}
                  label={block.label}
                  content={block.content.trim()}
                />
              ))}
            </div>

            {/* WORKFLOW */}
            <div className="sr-workflow">
              <div className="sr-workflow-title">📋 WORKFLOW</div>
              <div className="sr-workflow-steps">
                {[
                  {
                    n: '1', t: 'Copy the image prompt',
                    d: safeMode
                      ? 'Paste into ChatGPT Image — no reference photos needed in Safe Mode'
                      : 'Paste into ChatGPT Image and attach both reference photos — Character A first, then B',
                  },
                  {
                    n: '2', t: 'Generate the initial image',
                    d: 'The confrontation scene with both characters positioned on stage',
                  },
                  {
                    n: '3', t: 'Use the video prompts',
                    d: 'Paste each prompt into Seedance or Kling with the generated image as the starting frame',
                  },
                  {
                    n: '4', t: 'Assemble the sequence',
                    d: '4 videos × ~8 seconds = complete viral sequence',
                  },
                ].map(s => (
                  <div key={s.n} className="sr-workflow-step">
                    <div className="sr-workflow-num">{s.n}</div>
                    <div>
                      <strong>{s.t}</strong>
                      <span>{s.d}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
