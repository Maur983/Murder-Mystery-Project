import { Link } from 'react-router'
import { rooms } from '../data/rooms.js'
import './VisualNovel.css'

// Sends the player to the room that comes before this one on the house map.
// The Prologue has no parent room, so no button is shown there.
function GoBackButton({ roomId }) {
  const parentId = rooms[roomId].parent

  if (parentId === null) {
    return null
  }

  return (
    <Link to={`/${parentId}`} className="room-back">
      {'←'} Go back to {rooms[parentId].name}
    </Link>
  )
}

export default GoBackButton
