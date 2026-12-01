import { useEffect, useRef, useState } from 'react'
import './Cutscene.css'

/**
 * Plays one cutscene. No editing UI, so it is safe to drop into the game.
 *
 *   <Cutscene scene={intro} onFinish={() => setPlaying(false)} />
 *
 * Props
 *   scene         Object exported from the cutscene builder (a .json file).
 *   onFinish      Called after the last line is advanced, or when Esc is pressed.
 *   typeSpeed     Milliseconds per typed letter. 0 shows each line instantly. Default 25.
 *
 * Builder-only props (you normally don't need these in the game)
 *   index, onIndexChange   Control which line is showing from outside.
 *   showControls           Show Back / Restart buttons under the dialogue.
 */
export default function Cutscene({
  scene,
  onFinish,
  typeSpeed = 25,
  index: controlledIndex,
  onIndexChange,
  showControls = false,
}) {
  const characters = scene?.characters ?? []
  const lines = scene?.lines ?? []
  const background = scene?.background ?? ''

  const controlled = controlledIndex !== undefined
  const [innerIndex, setInnerIndex] = useState(0)
  const index = controlled ? controlledIndex : innerIndex
  const setIndex = (i) => {
    if (!controlled) setInnerIndex(i)
    onIndexChange?.(i)
  }

  // Start over if a different scene is handed in.
  useEffect(() => {
    if (!controlled) setInnerIndex(0)
  }, [scene, controlled])

  const line = lines[index]
  const speaker = line ? characters.find((c) => c.id === line.charId) : null
  const text = line?.text ?? ''

  const [shown, setShown] = useState(0)
  const typing = shown < text.length

  useEffect(() => {
    if (!typeSpeed) {
      setShown(text.length)
      return
    }
    setShown(0)
    if (!text) return
    const t = setInterval(() => {
      setShown((s) => {
        if (s >= text.length) {
          clearInterval(t)
          return s
        }
        return s + 1
      })
    }, typeSpeed)
    return () => clearInterval(t)
  }, [text, index, typeSpeed])

  const advance = () => {
    if (typing) setShown(text.length)
    else if (index < lines.length - 1) setIndex(index + 1)
    else onFinish?.()
  }

  // Keyboard handler always sees the latest values.
  const latest = useRef({})
  latest.current = {
    advance,
    back: () => setIndex(Math.max(0, index - 1)),
    skip: () => onFinish?.(),
  }

  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault()
        latest.current.advance()
      } else if (e.key === 'ArrowLeft') {
        latest.current.back()
      } else if (e.key === 'Escape') {
        latest.current.skip()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const renderGroup = (group) =>
    group.map((c) => (
      <div
        key={c.id}
        className={`cs-portrait ${speaker?.id === c.id ? 'active' : ''} ${
          speaker && speaker.id !== c.id ? 'dimmed' : ''
        }`}
        style={{ '--c': c.color }}
      >
        {c.src ? (
          <img
            src={c.src}
            alt={c.name}
            style={{ transform: c.flip ? 'scaleX(-1)' : 'none' }}
            draggable={false}
          />
        ) : (
          <div className="cs-placeholder">{(c.name || '?').slice(0, 1).toUpperCase()}</div>
        )}
      </div>
    ))

  return (
    <div
      className={`cs-stage ${background ? 'has-bg' : ''}`}
      style={background ? { backgroundImage: `url(${background})` } : undefined}
    >
      <div className="cs-cast left">{renderGroup(characters.filter((c) => c.side === 'left'))}</div>
      <div className="cs-cast right">{renderGroup(characters.filter((c) => c.side === 'right'))}</div>

      {line ? (
        <div className="cs-dialogue" onClick={advance} role="button" tabIndex={0}>
          {speaker && (
            <div className="cs-nametag" style={{ background: speaker.color }}>
              {speaker.name}
            </div>
          )}
          <p className={speaker ? '' : 'narration'}>{text.slice(0, shown)}</p>
          {!typing && <span className="cs-next">{index === lines.length - 1 ? '■' : '▼'}</span>}
        </div>
      ) : showControls ? (
        <div className="cs-dialogue">
          <p className="narration">No dialogue yet. Add lines in the script below.</p>
        </div>
      ) : null}

      {showControls && (
        <div className="cs-controls">
          <button onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0}>
            ◀ Back
          </button>
          <span>
            {lines.length ? index + 1 : 0} / {lines.length}
          </span>
          <button onClick={() => setIndex(0)}>⟲ Restart</button>
        </div>
      )}
    </div>
  )
}
