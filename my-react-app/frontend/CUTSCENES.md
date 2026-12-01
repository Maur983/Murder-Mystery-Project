# Cutscenes

Cutscenes are made in a separate **builder** and played in the game with a small
**`<Cutscene>`** component. The builder is a dev tool and is not part of the game bundle.

## For the cutscene maker

1. `npm install` (first time only), then `npm run dev`.
2. Open **http://localhost:5173/builder.html** (use the address Vite prints).
3. Build a cutscene: add characters (drop a PNG on each), pick a background, write the script.
   You can keep many cutscenes in the dropdown (`+ New`, `Duplicate`, `Delete`).
4. Click **Export** to download `<name>.json`. Put it in `src/cutscenes/` and commit it.
5. To edit one later, use **Import .json** in the builder, change it, and export again.

Work is auto-saved in *your browser* only. The exported `.json` files are the real source of
truth, so commit them. Don't clear browser data without exporting first.

Tips
- The exported file name is the cutscene name (`Intro Scene` becomes `intro-scene.json`).
- Images are shrunk automatically, but many big images make large files. Keep PNGs reasonable.
- Left/Right and Flip control where a character stands and which way it faces.
  Several characters on the same side stand in a row.

## For whoever is building the game

```jsx
import { useState } from 'react'
import Cutscene from './Cutscene'
import intro from './cutscenes/intro.json'

function Game() {
  const [introDone, setIntroDone] = useState(false)

  if (!introDone) {
    return <Cutscene scene={intro} onFinish={() => setIntroDone(true)} />
  }
  return <TheRestOfTheGame />
}
```

`<Cutscene>` props

| Prop        | What it does                                                          |
|-------------|-----------------------------------------------------------------------|
| `scene`     | The imported `.json` file (required).                                 |
| `onFinish`  | Called after the last line, or when the player presses Esc to skip.   |
| `typeSpeed` | Milliseconds per letter. `0` shows each line instantly. Default `25`. |

- Players advance with a click, Space, Enter, or →. ← goes back, Esc skips.
- It fills the width of its container at 16:9. Size it by wrapping it in a sized element.
- Its styles are all prefixed `cs-` and won't touch the rest of the game's CSS.
- To play a different cutscene in the same spot, change the `scene` prop (or give it a new `key`).
- It only needs `src/Cutscene.jsx` and `src/Cutscene.css`. Nothing from `src/builder/` is needed.

## Files

```
builder.html              builder page (dev only)
src/Cutscene.jsx          the player component  <- the game uses this
src/Cutscene.css
src/builder/              the builder (dev only)
src/cutscenes/*.json      exported cutscenes     <- commit these
```
