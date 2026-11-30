import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Normalize //admin → /admin so React Router can match it
if (typeof window !== 'undefined') {
  const p = window.location.pathname;
  if (p.startsWith('//')) {
    const normalized = p.replace(/^\/\//, '/');
    window.history.replaceState(null, '', normalized + window.location.search + window.location.hash);
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
