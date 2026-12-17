import { useState } from 'react'
import prologueRoom from '../../assets/placeholder prologue room.png'
import ClueObject from '../ClueObject.jsx'
import DialogueBox from '../DialogueBox.jsx'
import RoomExit from '../RoomExit.jsx'

const dialogue = [
  'I\'ve arrived at the scene of the last crime. Looks like it\'s been abandoned for some time now',
  '',
  'TBD 3' // Can add more here if prologue needs more dialogue 
]

function Prologue() {
  const [dialogueIndex, setDialogueIndex] = useState(0)
  const [discoveredClues, setDiscoveredClues] = useState([])

  const toggleClue = (clue) => {
    setDiscoveredClues((discovered) =>
      discovered.includes(clue)
        ? discovered.filter((discoveredClue) => discoveredClue !== clue)
        : [...discovered, clue]
    )
  }

  const advanceDialogue = () => {
    setDialogueIndex((index) => (index + 1) % dialogue.length)
  }

  return (
    <main className="prologue">
      <header className="prologue__heading">
        <p className="prologue__eyebrow">CSE 3150 Team 2</p>
        <h1>Murder Mystery Game</h1>
        <p className="prologue__intro">
          Hunt or be hunted. Find out who is murdering those close to you.
        </p>
      </header>

      <section className="mystery-room" aria-label="study">
        <img
          className="mystery-room__artwork"
          src={prologueRoom}
          alt="A dark, blue-lit manor interior with a staircase and a shattered doorway"
        />
        <p className="mystery-room__caption">Prologue room</p>
        <ClueObject
          label="Broken window"
          description="Looks like there was a struggle"
          x={32}
          y={62}
          discovered={discoveredClues.includes('letter')}
          onClick={() => toggleClue('letter')}
        />
        <ClueObject
          label="Crooked Painting"
          description="spooky"
          x={58}
          y={65}
          discovered={discoveredClues.includes('watch')}
          onClick={() => toggleClue('watch')}
        />
        
        <RoomExit to="upstairs" x={75} y={48} marker="↑" description="Go upstairs" />
        <RoomExit to="mainHall" x={43} y={55} description="Go through the door" />
        <RoomExit to="kitchen" x={10} y={60} description="Go through the broken door" />
      </section>

      <DialogueBox
        speaker="Your journal"
        text={dialogue[dialogueIndex]}
        onAdvance={advanceDialogue}
      />
    </main>
  )
}

export default Prologue