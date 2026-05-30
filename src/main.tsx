import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/ticktick-base.css'
import './styles/ticktick-layout.css'
import './styles/ticktick-pomodoro.css'
import './styles/ticktick-matrix.css'
import './styles/ticktick-music.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
