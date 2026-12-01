import { rooms } from '../data/rooms.js'
import prologueRoom from '../assets/placeholder prologue room.png'
import RoomExit from './RoomExit.jsx'
import GoBackButton from './GoBackButton.jsx'
import './VisualNovel.css'

// The shared layout for every room: picture, exits to the next rooms, and a back button.
// Whoever builds a room's items passes them in as children (for example ClueObject buttons).
function RoomShell({ roomId, children }) {
  const room = rooms[roomId]
  const exitCount = room.exits.length

  return (
    <main className="prologue">
      <header className="prologue__heading">
        <h1>{room.name}</h1>
      </header>

      <section className="mystery-room" aria-label={room.name}>
        <img
          className="mystery-room__artwork"
          src={prologueRoom}
          alt={`${room.name} (placeholder artwork)`}
        />
        <p className="mystery-room__caption">{room.name}</p>

        {children}

        {room.exits.map((exitId, index) => (
          <RoomExit
            key={exitId}
            to={exitId}
            x={((index + 1) / (exitCount + 1)) * 100}
            y={75}
          />
        ))}
      </section>

      <GoBackButton roomId={roomId} />
    </main>
  )
}

export default RoomShell
