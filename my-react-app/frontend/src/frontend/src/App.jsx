import { BrowserRouter, Routes, Route, useNavigate } from 'react-router'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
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
        <img src={heroImg} className="base" width="170" height="179" alt="" />
        <img src={reactLogo} className="framework" alt="React logo" />
        <img src={viteLogo} className="vite" alt="Vite logo" />
      </div>
      <div>
        <h1>Murder Mystery Game</h1>
      </div>
      <button
        type="button"
        className="counter"
        onClick={handleStartGame}
      >
        <img src={heroImg} className="base" width="170" height="179" alt="" />
        Start Game
      </button>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter> 
      <Routes>
        <Route path="/" element={<Home />} />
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

export default App