import { BrowserRouter, Routes, Route, useNavigate } from 'react-router'
import heroImg from './assets/hero.png'
import { useEffect, useRef, useState } from 'react'
import './App.css'
//import Nav from './components/Nav'
//import Prologue from './components/Pages/Prologue.jsx'
import Prologue from './components/Pages/Prologue.jsx'
import UpStairs from './components/Pages/UpStairs.jsx'
import Bedroom from './components/Pages/Bedroom.jsx'
import Balcony from './components/Pages/Balcony.jsx'
import Kitchen from './components/Pages/Kitchen.jsx'
import Backyard from './components/Pages/Backyard.jsx'
import MainHall from './components/Pages/MainHall.jsx'
import Basement from './components/Pages/Basement.jsx'
import DiningRoom from './components/Pages/DiningRoom.jsx'
import LivingRoom from './components/Pages/LivingRoom.jsx'

function Home() {
  const navigate = useNavigate()

  const handleStartGame = () => {
    navigate('/Prologue')
  }

  return (
    <section id="center">
      <div className="hero">
        <img
          src={heroImg}
          className="base"
          width="170"
          height="179"
          alt=""
        />
      </div>

      <h1>Murder Mystery Game</h1>

      <button
        type="button"
        className="counter"
        onClick={handleStartGame}
      >
        Start Game
      </button>
    </section>
  )
}
  
const STORAGE_KEY = 'dialogue-scene-v1'

const COLORS = ['#e86a5c', '#5c9ee8', '#e8c35c', '#7ed08a', '#b887e8', '#e887c4']

const uid = () => Math.random().toString(36).slice(2, 9)

const defaultState = () => {
  const a = { id: uid(), name: 'Detective', color: COLORS[1], side: 'left', flip: false, src: '' }
  const b = { id: uid(), name: 'Suspect', color: COLORS[0], side: 'right', flip: true, src: '' }
  return {
    characters: [a, b],
    lines: [
      { id: uid(), charId: a.id, text: 'Where were you on the night of the murder?' },
      { id: uid(), charId: b.id, text: "I told you already. I was at home, alone. You can't prove otherwise." },
      { id: uid(), charId: null, text: 'The room fell silent. Somewhere, a clock ticked.' },
      { id: uid(), charId: a.id, text: "Funny. Your neighbor says she saw your lights off all evening." },
    ],
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return defaultState()
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// Shrinks a big background image so it fits in localStorage.
function shrinkImage(file, maxSize = 1600) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      reject(e)
    }
    img.src = url
  })
}

function BackgroundPicker({ background, setBackground }) {
  const input = useRef(null)

  const onFile = async (file) => {
    if (!file) return
    setBackground(await shrinkImage(file))
  }

  return (
    <section className="panel bg-panel">
      <h2>Background</h2>

      <div className="bg-row">
        <div
          className="bg-drop"
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            onFile(e.dataTransfer.files[0])
          }}
          style={
            background
              ? { backgroundImage: `url(${background})` }
              : undefined
          }
        >
          {!background && <span>Drop an image or click</span>}

          <input
            type="file"
            accept="image/*"
            hidden
            ref={input}
            onChange={(e) => onFile(e.target.files[0])}
          />
        </div>

        <button onClick={() => input.current?.click()}>
          Choose image…
        </button>

        {background && (
          <button
            className="danger"
            onClick={() => setBackground('')}
          >
            Remove
          </button>
        )}
      </div>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Prologue_test" element={<h1>Prologue Test</h1>} />
        <Route path="/Dialogue" element={<DialogueScene />} />
        <Route path="/Prologue" element={<Prologue />} />
        <Route path="/upstairs" element={<UpStairs />} />
        <Route path="/bedroom" element={<Bedroom />} />
        <Route path="/balcony" element={<Balcony />} />
        <Route path="/kitchen" element={<Kitchen />} />
        <Route path="/backyard" element={<Backyard />} />
        <Route path="/mainHall" element={<MainHall />} />
        <Route path="/basement" element={<Basement />} />
        <Route path="/diningRoom" element={<DiningRoom />} />
        <Route path="/livingRoom" element={<LivingRoom />} />
      </Routes>
    </BrowserRouter>
  )
}
function Portrait({ character, active, dimmed }) {
  return (
    <div
      className={`portrait ${active ? 'active' : ''} ${dimmed ? 'dimmed' : ''}`}
      style={{ '--c': character.color }}
    >
      {character.src ? (
        <img
          src={character.src}
          alt={character.name}
          style={{ transform: character.flip ? 'scaleX(-1)' : 'none' }}
          draggable={false}
        />
      ) : (
        <div className="placeholder">{character.name.slice(0, 1).toUpperCase() || '?'}</div>
      )}
    </div>
  )
}

function DialogueBox({ speaker, text, onAdvance, isLast, typing }) {
  return (
    <div className="dialogue" onClick={onAdvance} role="button" tabIndex={0}>
      {speaker && (
        <div className="nametag" style={{ background: speaker.color }}>
          {speaker.name}
        </div>
      )}
      <p className={speaker ? '' : 'narration'}>{text}</p>
      {!typing && <span className="next">{isLast ? '■' : '▼'}</span>}
    </div>
  )
}

function Stage({ characters, lines, index, setIndex, background }) {
  const line = lines[index]
  const speaker = line ? characters.find((c) => c.id === line.charId) : null
  const text = line ? line.text : ''
  const [shown, setShown] = useState(0)
  const typing = shown < text.length

  useEffect(() => {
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
    }, 25)
    return () => clearInterval(t)
  }, [text, index])

  const advance = () => {
    if (typing) setShown(text.length)
    else if (index < lines.length - 1) setIndex(index + 1)
  }

  const advanceRef = useRef(advance)
  advanceRef.current = advance

  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault()
        advanceRef.current()
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => Math.max(0, i - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setIndex])

  const left = characters.filter((c) => c.side === 'left')
  const right = characters.filter((c) => c.side === 'right')
  const renderGroup = (group) =>
    group.map((c) => (
      <Portrait
        key={c.id}
        character={c}
        active={speaker?.id === c.id}
        dimmed={speaker && speaker.id !== c.id}
      />
    ))

  return (
    <div
      className="stage"
      style={
        background
          ? {
              backgroundImage: `url(${background})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      <div className="cast left">{renderGroup(left)}</div>
      <div className="cast right">{renderGroup(right)}</div>
      {line ? (
        <DialogueBox
          speaker={speaker}
          text={text.slice(0, shown)}
          onAdvance={advance}
          isLast={index === lines.length - 1}
          typing={typing}
        />
      ) : (
        <div className="dialogue empty">
          <p className="narration">No dialogue yet. Add lines below.</p>
        </div>
      )}
      <div className="controls">
        <button onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0}>
          ◀ Back
        </button>
        <span>
          {lines.length ? index + 1 : 0} / {lines.length}
        </span>
        <button onClick={() => setIndex(0)}>⟲ Restart</button>
      </div>
    </div>
  )
}

function CharacterEditor({ characters, setCharacters }) {
  const fileInputs = useRef({})

  const update = (id, patch) =>
    setCharacters((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const onFile = async (id, file) => {
    if (!file) return
    const src = await readFileAsDataURL(file)
    update(id, { src })
  }

  const addCharacter = () =>
    setCharacters((cs) => [
      ...cs,
      {
        id: uid(),
        name: `Character ${cs.length + 1}`,
        color: COLORS[cs.length % COLORS.length],
        side: cs.length % 2 ? 'right' : 'left',
        flip: cs.length % 2 === 1,
        src: '',
      },
    ])

  const remove = (id) => setCharacters((cs) => cs.filter((c) => c.id !== id))

  return (
    <section className="panel">
      <h2>Characters</h2>
      <div className="char-list">
        {characters.map((c) => (
          <div className="char-card" key={c.id} style={{ '--c': c.color }}>
            <div
              className="drop"
              onClick={() => fileInputs.current[c.id]?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                onFile(c.id, e.dataTransfer.files[0])
              }}
              title="Click or drop a PNG"
            >
              {c.src ? <img src={c.src} alt="" /> : <span>Drop PNG<br />or click</span>}
              <input
                type="file"
                accept="image/png,image/*"
                hidden
                ref={(el) => (fileInputs.current[c.id] = el)}
                onChange={(e) => onFile(c.id, e.target.files[0])}
              />
            </div>
            <div className="fields">
              <input
                value={c.name}
                onChange={(e) => update(c.id, { name: e.target.value })}
                placeholder="Name"
              />
              <div className="row">
                <select value={c.side} onChange={(e) => update(c.id, { side: e.target.value })}>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
                <input
                  type="color"
                  value={c.color}
                  onChange={(e) => update(c.id, { color: e.target.value })}
                  title="Name tag color"
                />
                <label className="check">
                  <input
                    type="checkbox"
                    checked={c.flip}
                    onChange={(e) => update(c.id, { flip: e.target.checked })}
                  />
                  Flip
                </label>
              </div>
              <button className="danger" onClick={() => remove(c.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={addCharacter}>+ Add character</button>
    </section>
  )
}

function ScriptEditor({ characters, lines, setLines, index, setIndex }) {
  const [draft, setDraft] = useState('')
  const [draftChar, setDraftChar] = useState('')

  const charId = draftChar || characters[0]?.id || ''

  const addLine = () => {
    if (!draft.trim()) return
    setLines((ls) => [
      ...ls,
      { id: uid(), charId: charId === 'narrator' ? null : charId, text: draft.trim() },
    ])
    setDraft('')
  }

  const updateLine = (id, patch) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))

  const move = (i, dir) =>
    setLines((ls) => {
      const j = i + dir
      if (j < 0 || j >= ls.length) return ls
      const copy = [...ls]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })

  const removeLine = (id) => setLines((ls) => ls.filter((l) => l.id !== id))

  return (
    <section className="panel">
      <h2>Script</h2>
      <ol className="script">
        {lines.map((l, i) => (
          <li key={l.id} className={i === index ? 'current' : ''}>
            <button className="play" onClick={() => setIndex(i)} title="Jump to this line">
              ▶
            </button>
            <select
              value={l.charId ?? 'narrator'}
              onChange={(e) =>
                updateLine(l.id, { charId: e.target.value === 'narrator' ? null : e.target.value })
              }
            >
              <option value="narrator">Narrator</option>
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={l.text}
              onChange={(e) => updateLine(l.id, { text: e.target.value })}
            />
            <div className="mini">
              <button onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
              <button onClick={() => move(i, 1)} disabled={i === lines.length - 1}>↓</button>
              <button className="danger" onClick={() => removeLine(l.id)}>✕</button>
            </div>
          </li>
        ))}
      </ol>
      <div className="add-line">
        <select value={charId} onChange={(e) => setDraftChar(e.target.value)}>
          <option value="narrator">Narrator</option>
          {characters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <textarea
          rows={2}
          placeholder="Type a new line of dialogue…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              addLine()
            }
          }}
        />
        <button onClick={addLine}>Add line</button>
      </div>
    </section>
  )
}

function DialogueScene() {
  const [initial] = useState(loadState)
  const [characters, setCharacters] = useState(initial.characters)
  const [lines, setLines] = useState(initial.lines)
  const [background, setBackground] = useState(initial.background || '')
  const [index, setIndex] = useState(0)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ characters, lines, background }))
    } catch {
      /* storage full or unavailable; the scene still works this session */
    }
  }, [characters, lines, background])

  useEffect(() => {
    if (index > lines.length - 1) setIndex(Math.max(0, lines.length - 1))
  }, [lines.length, index])

  return (
    <main className="app">
      <h1>Dialogue Scene</h1>
      <Stage
        characters={characters}
        lines={lines}
        index={index}
        setIndex={setIndex}
        background={background}
      />
      <p className="hint">
        Click the box, or press Space / Enter, to advance. ← goes back.
      </p>
      <BackgroundPicker background={background} setBackground={setBackground} />
      <div className="editors">
        <CharacterEditor characters={characters} setCharacters={setCharacters} />
        <ScriptEditor
          characters={characters}
          lines={lines}
          setLines={setLines}
          index={index}
          setIndex={setIndex}
        />
      </div>
    </main>
  )
}

export default App