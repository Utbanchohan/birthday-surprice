import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/globals.css'
import './styles/components.css'
import './styles/intro.css'
import './styles/sections.css'
import './styles/cake.css'
import './styles/portrait.css'
import './styles/game.css'
import './styles/final-portrait.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
