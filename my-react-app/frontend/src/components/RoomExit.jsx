import { Link } from 'react-router'
import { rooms } from '../data/rooms.js'
import './VisualNovel.css'

// A clickable spot on the room picture that walks the player into another room.
// "to" is a room key from data/rooms.js, for example "kitchen".
function RoomExit({ to, x = 50, y = 75, marker = '→', description }) {
  const room = rooms[to]

  return (
    <Link
      to={`/${to}`}
      className="clue-object room-exit"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <span className="clue-object__marker" aria-hidden="true">{marker}</span>
      <span className="clue-object__label">{room.name}</span>
      {description && <span className="clue-object__description">{description}</span>}
    </Link>
  )
}

export default RoomExit
