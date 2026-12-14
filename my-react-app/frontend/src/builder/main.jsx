import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './builder.css'
import Builder from './Builder.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Builder />
  </StrictMode>,
)
