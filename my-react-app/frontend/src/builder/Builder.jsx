import { useEffect, useRef, useState } from 'react'
import Cutscene from '../Cutscene'

const STORAGE_KEY = 'cutscene-builder-v2'
const OLD_STORAGE_KEY = 'dialogue-scene-v1'
const COLORS = ['#e86a5c', '#5c9ee8', '#e8c35c', '#7ed08a', '#b887e8', '#e887c4']

const uid = () => Math.random().toString(36).slice(2, 9)

const blankScene = (name = 'New cutscene') => ({
  id: uid(),
  name,
  background: '',
  characters: [],
  lines: [],
})

const sampleScene = () => {
  const a = { id: uid(), name: 'Detective', color: COLORS[1], side: 'left', flip: false, src: '' }
  const b = { id: uid(), name: 'Suspect', color: COLORS[0], side: 'right', flip: true, src: '' }
  return {
    id: uid(),
    name: 'intro',
    background: '',
    characters: [a, b],
    lines: [
      { id: uid(), charId: a.id, text: 'Where were you on the night of the murder?' },
      { id: uid(), charId: b.id, text: "I told you already. I was at home, alone." },
      { id: uid(), charId: null, text: 'The room fell silent. Somewhere, a clock ticked.' },
    ],
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed.scenes?.length) return parsed
    }
  } catch {
    /* fall through */
  }
  // Carry over the single scene from the earlier version of the tool.
  try {
    const old = localStorage.getItem(OLD_STORAGE_KEY)
    if (old) {
      const o = JSON.parse(old)
      const scene = { id: uid(), name: 'intro', background: o.background || '', ...o }
      scene.id = uid()
      return { scenes: [scene], currentId: scene.id }
    }
  } catch {
    /* fall through */
  }
  const scene = sampleScene()
  return { scenes: [scene], currentId: scene.id }
}

// Downscales an image so exports stay a reasonable size. PNGs keep their transparency.
function shrinkImage(file, { maxW, maxH, type, quality }) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width, maxH / img.height)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL(type, quality))
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      reject(e)
    }
    img.src = url
  })
}

const shrinkCharacter = (file) => shrinkImage(file, { maxW: 1400, maxH: 1400, type: 'image/png' })
const shrinkBackground = (file) =>
  shrinkImage(file, { maxW: 1920, maxH: 1080, type: 'image/jpeg', quality: 0.85 })

const slug = (s) =>
  (s || 'cutscene')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'cutscene'

function downloadScene(scene) {
  const { name, background, characters, lines } = scene
  const blob = new Blob([JSON.stringify({ name, background, characters, lines }, null, 2)], {
    type: 'application/json',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${slug(name)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/* ---------------- Library bar ---------------- */

function Library({ scenes, currentId, setCurrentId, setScenes, scene, onImportError }) {
  const importRef = useRef(null)

  const rename = (name) =>
    setScenes((ss) => ss.map((s) => (s.id === scene.id ? { ...s, name } : s)))

  const add = (s) => {
    setScenes((ss) => [...ss, s])
    setCurrentId(s.id)
  }

  const duplicate = () => {
    const idMap = {}
    const characters = scene.characters.map((c) => {
      idMap[c.id] = uid()
      return { ...c, id: idMap[c.id] }
    })
    const lines = scene.lines.map((l) => ({
      ...l,
      id: uid(),
      charId: l.charId ? idMap[l.charId] ?? null : null,
    }))
    add({ ...scene, id: uid(), name: `${scene.name} copy`, characters, lines })
  }

  const remove = () => {
    if (scenes.length === 1) return
    if (!window.confirm(`Delete "${scene.name}"? This can't be undone.`)) return
    const rest = scenes.filter((s) => s.id !== scene.id)
    setScenes(rest)
    setCurrentId(rest[0].id)
  }

  const onImport = async (file) => {
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!Array.isArray(data.characters) || !Array.isArray(data.lines)) {
        throw new Error('not a cutscene file')
      }
      add({
        id: uid(),
        name: data.name || file.name.replace(/\.json$/i, ''),
        background: data.background || '',
        characters: data.characters,
        lines: data.lines,
      })
    } catch {
      onImportError(`Couldn't import "${file.name}". Is it a cutscene .json exported from this tool?`)
    }
  }

  return (
    <section className="panel library">
      <div className="lib-row">
        <label>
          Cutscene
          <select value={currentId} onChange={(e) => setCurrentId(e.target.value)}>
            {scenes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name || '(unnamed)'}
              </option>
            ))}
          </select>
        </label>
        <label className="grow">
          Name (also the exported file name)
          <input value={scene.name} onChange={(e) => rename(e.target.value)} />
        </label>
      </div>
      <div className="lib-row buttons">
        <button onClick={() => add(blankScene())}>+ New</button>
        <button onClick={duplicate}>Duplicate</button>
        <button className="danger" onClick={remove} disabled={scenes.length === 1}>
          Delete
        </button>
        <span className="spacer" />
        <button onClick={() => importRef.current?.click()}>Import .json…</button>
        <input
          ref={importRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            onImport(e.target.files[0])
            e.target.value = ''
          }}
        />
        <button className="primary" onClick={() => downloadScene(scene)}>
          ⬇ Export {slug(scene.name)}.json
        </button>
      </div>
    </section>
  )
}

/* ---------------- Background ---------------- */

function BackgroundPicker({ background, setBackground }) {
  const input = useRef(null)
  const onFile = async (file) => {
    if (!file) return
    setBackground(await shrinkBackground(file))
  }
  return (
    <section className="panel">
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
          style={background ? { backgroundImage: `url(${background})` } : undefined}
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
        <button onClick={() => input.current?.click()}>Choose image…</button>
        {background && (
          <button className="danger" onClick={() => setBackground('')}>
            Remove
          </button>
        )}
      </div>
    </section>
  )
}

/* ---------------- Characters ---------------- */

function CharacterEditor({ characters, setCharacters }) {
  const fileInputs = useRef({})

  const update = (id, patch) =>
    setCharacters((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const onFile = async (id, file) => {
    if (!file) return
    update(id, { src: await shrinkCharacter(file) })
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
              {c.src ? (
                <img src={c.src} alt="" />
              ) : (
                <span>
                  Drop PNG
                  <br />
                  or click
                </span>
              )}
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

/* ---------------- Script ---------------- */

function ScriptEditor({ characters, lines, setLines, index, setIndex }) {
  const [draft, setDraft] = useState('')
  const [draftChar, setDraftChar] = useState('')

  const charId = draftChar || characters[0]?.id || 'narrator'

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

  const speakerOptions = (
    <>
      <option value="narrator">Narrator</option>
      {characters.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </>
  )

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
              {speakerOptions}
            </select>
            <textarea
              rows={2}
              value={l.text}
              onChange={(e) => updateLine(l.id, { text: e.target.value })}
            />
            <div className="mini">
              <button onClick={() => move(i, -1)} disabled={i === 0}>
                ↑
              </button>
              <button onClick={() => move(i, 1)} disabled={i === lines.length - 1}>
                ↓
              </button>
              <button className="danger" onClick={() => removeLine(l.id)}>
                ✕
              </button>
            </div>
          </li>
        ))}
      </ol>
      <div className="add-line">
        <select value={charId} onChange={(e) => setDraftChar(e.target.value)}>
          {speakerOptions}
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

/* ---------------- App ---------------- */

export default function Builder() {
  const [initial] = useState(loadState)
  const [scenes, setScenes] = useState(initial.scenes)
  const [currentId, setCurrentId] = useState(initial.currentId)
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState('')

  const scene = scenes.find((s) => s.id === currentId) ?? scenes[0]

  const patchScene = (fn) => setScenes((ss) => ss.map((s) => (s.id === scene.id ? fn(s) : s)))
  const setCharacters = (f) =>
    patchScene((s) => ({ ...s, characters: typeof f === 'function' ? f(s.characters) : f }))
  const setLines = (f) =>
    patchScene((s) => ({ ...s, lines: typeof f === 'function' ? f(s.lines) : f }))
  const setBackground = (background) => patchScene((s) => ({ ...s, background }))

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ scenes, currentId: scene.id }))
      setMessage((m) => (m.startsWith('Not saving') ? '' : m))
    } catch {
      setMessage(
        'Not saving: browser storage is full. Export your cutscenes as .json now, then remove big images or old cutscenes.',
      )
    }
  }, [scenes, scene.id])

  // Going to a different cutscene starts at line 1; also keep the index in range.
  useEffect(() => setIndex(0), [scene.id])
  useEffect(() => {
    if (index > scene.lines.length - 1) setIndex(Math.max(0, scene.lines.length - 1))
  }, [scene.lines.length, index])

  return (
    <main className="app">
      <h1>Cutscene Builder</h1>
      {message && (
        <div className="notice" onClick={() => setMessage('')}>
          {message}
        </div>
      )}
      <Library
        scenes={scenes}
        currentId={scene.id}
        setCurrentId={setCurrentId}
        setScenes={setScenes}
        scene={scene}
        onImportError={setMessage}
      />
      <div className="preview">
        <Cutscene scene={scene} index={index} onIndexChange={setIndex} showControls />
      </div>
      <p className="hint">Click the box, or press Space / Enter, to advance. ← goes back.</p>
      <BackgroundPicker background={scene.background} setBackground={setBackground} />
      <div className="editors">
        <CharacterEditor characters={scene.characters} setCharacters={setCharacters} />
        <ScriptEditor
          characters={scene.characters}
          lines={scene.lines}
          setLines={setLines}
          index={index}
          setIndex={setIndex}
        />
      </div>
    </main>
  )
}
