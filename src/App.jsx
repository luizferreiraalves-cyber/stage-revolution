import React, { useState, useRef } from 'react'

// ─── CHARACTER CARD ──────────────────────────────────────────────────────────
function CharacterCard({ label, value, onChange }) {
  return (
    <div>
      <div style={styles.cardLabel}>{label}</div>
      <input
        style={styles.input}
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
    { id: 'universe', emoji: '🎭', title: "Character's Universe", desc: "Stage fuses both characters' worlds" },
    { id: 'ninja',    emoji: '🥷', title: 'Classic Ninja',         desc: 'Traditional Japanese ninja stage' },
  ]
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      {opts.map(o => (
        <div
          key={o.id}
          onClick={() => onChange(o.id)}
          style={{
            ...styles.scenCard,
            borderColor: value === o.id ? 'rgba(245,168,0,0.40)' : 'rgba(245,244,240,0.09)',
            background:  value === o.id ? 'rgba(245,168,0,0.10)'  : '#121216',
            boxShadow:   value === o.id ? '0 0 16px rgba(245,168,0,0.18)' : 'none',
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 6 }}>{o.emoji}</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: value === o.id ? '#F5A800' : '#A6A29A', marginBottom: 3 }}>{o.title}</div>
          <div style={{ fontSize: 10, color: '#A6A29A', lineHeight: 1.4 }}>{o.desc}</div>
        </div>
      ))}
    </div>
  )
}

// ─── SAFE MODE TOGGLE ────────────────────────────────────────────────────────
function SafeModeToggle({ value, onChange }) {
  return (
    <div style={styles.safeModeBox}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 18 }}>{value ? '🛡️' : '⚡'}</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: value ? '#4ade80' : '#F5A800', marginBottom: 2 }}>
              {value ? 'Safe Mode ON' : 'Standard Mode'}
            </div>
            <div style={{ fontSize: 10, color: '#A6A29A', lineHeight: 1.5 }}>
              {value
                ? 'No character names in prompt — visual description only, extra wide camera'
                : 'Cites character name + optional reference photo — more accurate, higher block risk'}
            </div>
          </div>
        </div>

        {/* Toggle switch */}
        <div
          onClick={() => onChange(!value)}
          style={{
            width: 44, height: 24, borderRadius: 12, cursor: 'pointer',
            background: value ? 'rgba(74,222,128,0.3)' : 'rgba(245,168,0,0.20)',
            border: `1px solid ${value ? 'rgba(74,222,128,0.5)' : 'rgba(245,168,0,0.40)'}`,
            position: 'relative', flexShrink: 0, transition: 'all 0.2s',
          }}
        >
          <div style={{
            width: 18, height: 18, borderRadius: '50%',
            background: value ? '#4ade80' : '#F5A800',
            position: 'absolute', top: 2,
            left: value ? 22 : 2,
            transition: 'all 0.2s',
            boxShadow: value ? '0 0 8px rgba(74,222,128,0.6)' : '0 0 8px rgba(245,168,0,0.55)',
          }} />
        </div>
      </div>

      {/* Mode details */}
      <div style={styles.safeModeDetail}>
        {value ? (
          <>
            <div style={styles.safeModeTagGreen}>✓ Character name never mentioned in the prompt</div>
            <div style={styles.safeModeTagGreen}>✓ Described only by iconic visual elements (colors, silhouette, accessories)</div>
            <div style={styles.safeModeTagGreen}>✓ No reference photo needed — appearance inferred automatically</div>
            <div style={styles.safeModeTagGreen}>✓ Extra wide camera — performers appear small, no facial details visible</div>
          </>
        ) : (
          <>
            <div style={styles.safeModeTagAmber}>⚡ Character name cited directly in the prompt</div>
            <div style={styles.safeModeTagAmber}>⚡ Reference photo optional — attach for better likeness</div>
            <div style={styles.safeModeTagAmber}>⚡ Standard audience distance camera</div>
            <div style={styles.safeModeTagAmber}>⚡ Higher fidelity — may trigger content filters</div>
          </>
        )}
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
    <div style={{ ...styles.promptBlock, borderLeftColor: isImage ? '#F5A800' : '#F5C451' }}>
      <div style={styles.promptBlockHeader}>
        <span style={{
          fontSize: 11, fontFamily: "'Space Grotesk', Inter, sans-serif", fontWeight: 700,
          color: isImage ? '#F5A800' : '#F5C451', letterSpacing: '0.1em',
        }}>
          {isImage ? '🖼' : '🎬'} {label}
        </span>
        <button onClick={copy} style={{
          ...styles.copyBtn,
          background:  copied ? 'rgba(34,197,94,0.2)'  : 'rgba(245,168,0,0.10)',
          color:       copied ? '#4ade80'               : '#F5A800',
          borderColor: copied ? 'rgba(34,197,94,0.4)'  : 'rgba(245,168,0,0.40)',
        }}>
          {copied ? '✓ Copied' : '📋 Copy'}
        </button>
      </div>

      <div style={styles.promptText}>{content}</div>

      {isImage ? (
        <div style={styles.imageTip}>
          <span style={{ fontSize: 16 }}>💡</span>
          <span>
            Paste into <strong style={{ color: '#F5A800' }}>ChatGPT Image</strong>, then attach your two reference photos directly in the chat — one for each character.
          </span>
        </div>
      ) : (
        <div style={{ ...styles.imageTip, borderColor: 'rgba(245,196,81,0.20)', background: 'rgba(245,196,81,0.04)' }}>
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
    <div style={styles.app}>

      {/* ── HERO ── */}
      <div style={styles.hero}>
        <div style={styles.heroInner}>
          <div style={styles.heroTag}>PROMPT GENERATOR</div>
          <h1 style={styles.heroTitle}>
            Any character.<br />
            <span style={styles.heroAccent}>A viral show.</span>
          </h1>
          <p style={styles.heroDesc}>
            Type two character names, pick a scenario, and get a full prompt sequence — ready to use with your reference photos in ChatGPT Image and Seedance.
          </p>
        </div>
      </div>

      {/* ── BUILDER ── */}
      <div style={styles.builder}>

        {/* 01 CHARACTERS */}
        <section style={styles.section}>
          <div style={styles.sectionLabel}>
            <span style={{ color: '#F5A800' }}>01</span> CHARACTERS
          </div>
          <div style={styles.charGrid}>
            <CharacterCard label="Character A (left)"  value={charA} onChange={setCharA} />
            <CharacterCard label="Character B (right)" value={charB} onChange={setCharB} />
          </div>
        </section>

        {/* 02 SCENARIO */}
        <section style={styles.section}>
          <div style={styles.sectionLabel}>
            <span style={{ color: '#F5A800' }}>02</span> SCENARIO
          </div>
          <ScenarioSelector value={scenario} onChange={setScenario} />
        </section>

        {/* 03 FILTER MODE */}
        <section style={styles.section}>
          <div style={styles.sectionLabel}>
            <span style={{ color: '#F5A800' }}>03</span> FILTER MODE
          </div>
          <SafeModeToggle value={safeMode} onChange={setSafeMode} />
        </section>

        {/* REFERENCE TIP — only shown in standard mode */}
        {!safeMode && (
          <div style={styles.refTip}>
            <div style={{ fontSize: 22 }}>📎</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#F5A800', marginBottom: 3 }}>
                How reference photos work
              </div>
              <div style={{ fontSize: 11, color: '#A6A29A', lineHeight: 1.6 }}>
                After generating, paste the image prompt directly into <strong style={{ color: '#F5A800' }}>ChatGPT Image</strong> and attach your two reference photos there — one per character, in order (A first, B second). The prompt already instructs the AI to use each photo as an identity reference.
              </div>
            </div>
          </div>
        )}

        {/* SAFE MODE TIP */}
        {safeMode && (
          <div style={{ ...styles.refTip, borderColor: 'rgba(74,222,128,0.2)', background: 'rgba(74,222,128,0.04)' }}>
            <div style={{ fontSize: 22 }}>🛡️</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#4ade80', marginBottom: 3 }}>
                Safe Mode active — no photos needed
              </div>
              <div style={{ fontSize: 11, color: '#A6A29A', lineHeight: 1.6 }}>
                The prompt describes each character by visual elements only — no names, no reference photos required. Just paste the image prompt into <strong style={{ color: '#4ade80' }}>ChatGPT Image</strong> and generate directly.
              </div>
            </div>
          </div>
        )}

        {/* GENERATE BUTTON */}
        <button
          onClick={generate}
          disabled={loading || !canGenerate}
          style={{
            ...styles.generateBtn,
            opacity: loading || !canGenerate ? 0.5 : 1,
            cursor:  loading || !canGenerate ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={styles.spinner} />
              Generating prompts...
            </span>
          ) : '🎬 Generate Prompts'}
        </button>

        {!canGenerate && !loading && (
          <div style={styles.validationHint}>⚠ Both character names are required</div>
        )}

        {error && (
          <div style={styles.errorBox}>⚠️ {error}</div>
        )}

        {/* RESULTS */}
        {result && result.length > 0 && (
          <div ref={resultRef} style={styles.resultSection}>
            <div style={styles.resultHeader}>
              <div style={styles.sectionLabel}>
                <span style={{ color: '#F5A800' }}>✓</span> PROMPTS GENERATED
                {safeMode && (
                  <span style={{
                    fontSize: 9, background: 'rgba(74,222,128,0.15)',
                    border: '1px solid rgba(74,222,128,0.3)', color: '#4ade80',
                    borderRadius: 4, padding: '2px 6px', marginLeft: 6,
                  }}>🛡️ SAFE MODE</span>
                )}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(rawText)}
                style={styles.copyAllBtn}
              >
                📋 Copy all
              </button>
            </div>

            <div style={styles.promptsGrid}>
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
            <div style={styles.workflowBox}>
              <div style={styles.workflowTitle}>📋 WORKFLOW</div>
              <div style={styles.workflowSteps}>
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
                  <div key={s.n} style={styles.workflowStep}>
                    <div style={styles.workflowNum}>{s.n}</div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#F5F4F0' }}>{s.t}</div>
                      <div style={{ fontSize: 11, color: '#A6A29A', marginTop: 2 }}>{s.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── FOOTER ── */}
      <footer style={styles.footer}>
        <span>© 2026</span>
        <span style={{ color: 'rgba(245,244,240,0.18)' }}>•</span>
        <span style={{
          fontFamily: "'Space Grotesk', Inter, sans-serif", fontSize: '0.6rem', fontWeight: 700,
          letterSpacing: '0.16em', color: '#F5A800',
        }}>STAGE REVOLUTION</span>
      </footer>
    </div>
  )
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const styles = {
  app: {
    minHeight: '100vh', background: '#09090B', color: '#F5F4F0',
    fontFamily: 'Inter, sans-serif', display: 'flex', flexDirection: 'column',
  },
  hero: {
    padding: '40px 24px 32px',
    background: 'linear-gradient(180deg, #0D0D10 0%, #09090B 100%)',
    borderBottom: '1px solid rgba(245,244,240,0.09)',
  },
  heroInner:  { maxWidth: 680, margin: '0 auto', textAlign: 'center' },
  heroTag: {
    fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: '0.55rem',
    letterSpacing: '0.3em', color: '#A6A29A', marginBottom: 14,
  },
  heroTitle: {
    fontFamily: "'Space Grotesk', Inter, sans-serif", fontSize: 'clamp(24px, 5vw, 40px)',
    fontWeight: 700, lineHeight: 1.2, color: '#F5F4F0', marginBottom: 14,
  },
  heroAccent: {
    color: '#F5A800',
  },
  heroDesc: { fontSize: 14, color: '#A6A29A', lineHeight: 1.7, maxWidth: 480, margin: '0 auto' },
  builder: {
    maxWidth: 780, margin: '0 auto', padding: '32px 24px 60px',
    display: 'flex', flexDirection: 'column', gap: 28, width: '100%',
  },
  section:      { display: 'flex', flexDirection: 'column', gap: 12 },
  sectionLabel: {
    fontFamily: "'Space Grotesk', Inter, sans-serif", fontSize: '0.6rem', fontWeight: 700,
    letterSpacing: '0.25em', textTransform: 'uppercase', color: '#A6A29A',
    display: 'flex', alignItems: 'center', gap: 8,
  },
  charGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14,
  },
  cardLabel: {
    fontSize: 11, fontWeight: 600, color: '#A6A29A', marginBottom: 6, letterSpacing: '0.05em',
  },
  input: {
    width: '100%', padding: '11px 14px', background: '#121216',
    border: '1px solid rgba(245,244,240,0.09)', borderRadius: 8,
    color: '#F5F4F0', fontSize: 13, outline: 'none',
    fontFamily: 'Inter, sans-serif', transition: 'border-color 0.15s', boxSizing: 'border-box',
  },
  scenCard: {
    flex: 1, padding: '16px 14px', borderRadius: 10, border: '1px solid',
    cursor: 'pointer', textAlign: 'center', transition: 'all 0.18s',
  },
  safeModeBox: {
    padding: '16px', borderRadius: 10, background: '#121216',
    border: '1px solid rgba(245,244,240,0.09)', display: 'flex', flexDirection: 'column', gap: 12,
  },
  safeModeDetail: { display: 'flex', flexDirection: 'column', gap: 5 },
  safeModeTagGreen: {
    fontSize: 10, color: '#4ade80', padding: '4px 8px', borderRadius: 5,
    border: '1px solid rgba(74,222,128,0.2)', background: 'rgba(74,222,128,0.05)',
  },
  safeModeTagAmber: {
    fontSize: 10, color: '#A6A29A', padding: '4px 8px', borderRadius: 5,
    border: '1px solid rgba(245,244,240,0.09)', background: 'rgba(245,168,0,0.04)',
  },
  refTip: {
    display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 16px',
    borderRadius: 10, background: 'rgba(245,168,0,0.05)', border: '1px solid rgba(245,168,0,0.20)',
  },
  generateBtn: {
    width: '100%', padding: '16px',
    background: 'linear-gradient(135deg, #FFC233, #F5A800)',
    border: 'none', borderRadius: 10, color: '#09090B', fontSize: 15, fontWeight: 700,
    fontFamily: "'Space Grotesk', Inter, sans-serif", letterSpacing: '0.05em',
    boxShadow: '0 10px 34px rgba(245,168,0,0.28)', transition: 'all 0.2s',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  validationHint: { fontSize: 11, color: '#A6A29A', textAlign: 'center', marginTop: -16 },
  spinner: {
    width: 16, height: 16, border: '2px solid rgba(9,9,11,0.25)',
    borderTop: '2px solid #09090B', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite', display: 'inline-block',
  },
  errorBox: {
    padding: '12px 16px', borderRadius: 8,
    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
    color: '#f87171', fontSize: 12,
  },
  resultSection: { display: 'flex', flexDirection: 'column', gap: 16 },
  resultHeader:  { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  promptsGrid:   { display: 'flex', flexDirection: 'column', gap: 12 },
  promptBlock: {
    background: '#121216', border: '1px solid rgba(245,244,240,0.09)',
    borderLeft: '3px solid', borderRadius: 10, padding: 16,
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  promptBlockHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  promptText: {
    fontSize: 12, lineHeight: 1.8, color: '#A6A29A', whiteSpace: 'pre-wrap',
    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
    background: '#0D0D10', padding: '12px 14px', borderRadius: 7,
    border: '1px solid rgba(245,244,240,0.09)',
  },
  copyBtn: {
    padding: '5px 12px', borderRadius: 6, border: '1px solid',
    cursor: 'pointer', fontSize: 10, fontWeight: 600, transition: 'all 0.15s',
  },
  copyAllBtn: {
    padding: '6px 14px', borderRadius: 6, background: 'rgba(245,168,0,0.10)',
    border: '1px solid rgba(245,168,0,0.40)', color: '#F5A800',
    fontSize: 11, fontWeight: 600, cursor: 'pointer',
  },
  imageTip: {
    display: 'flex', gap: 8, alignItems: 'flex-start', padding: '8px 12px', borderRadius: 7,
    background: 'rgba(245,168,0,0.05)', border: '1px solid rgba(245,168,0,0.18)',
    fontSize: 11, color: '#A6A29A', lineHeight: 1.5,
  },
  workflowBox: {
    padding: '20px', borderRadius: 10, background: '#0D0D10',
    border: '1px solid rgba(245,244,240,0.09)',
  },
  workflowTitle: {
    fontFamily: "'Space Grotesk', Inter, sans-serif", fontSize: '0.65rem', fontWeight: 700,
    letterSpacing: '0.2em', color: '#A6A29A', marginBottom: 16,
  },
  workflowSteps: { display: 'flex', flexDirection: 'column', gap: 12 },
  workflowStep:  { display: 'flex', gap: 12, alignItems: 'flex-start' },
  workflowNum: {
    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, #FFC233, #F5A800)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 700, color: '#09090B',
  },
  footer: {
    padding: '13px 20px', borderTop: '1px solid rgba(245,244,240,0.09)',
    textAlign: 'center', fontSize: 10, color: '#A6A29A', background: '#121216',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 'auto',
  },
}

// ─── GLOBAL STYLES ───────────────────────────────────────────────────────────
const styleEl = document.createElement('style')
styleEl.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  html, body { scrollbar-width: none; -ms-overflow-style: none; }
  html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
`
document.head.appendChild(styleEl)
document.documentElement.style.background = '#09090B'
document.body.style.background = '#09090B'
document.body.style.margin = '0'
document.body.style.padding = '0'
document.body.style.overflowX = 'hidden'

const root = document.getElementById('root')
if (root) {
  root.style.background = '#09090B'
  root.style.minHeight = '100vh'
}
