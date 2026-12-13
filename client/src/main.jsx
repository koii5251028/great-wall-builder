import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import ThumbScene from './components/ThumbScene.jsx'

const thumb = new URLSearchParams(location.search).get('thumb')
if (thumb) document.documentElement.style.cssText = 'background: transparent'

createRoot(document.getElementById('root')).render(
  <StrictMode>{thumb ? <ThumbScene partId={thumb} /> : <App />}</StrictMode>,
)
