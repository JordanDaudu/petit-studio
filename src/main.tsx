import { createRoot } from 'react-dom/client'
import App from './App'
import { countStudioVisit } from './core/visits'
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD) countStudioVisit(import.meta.env.GOATCOUNTER_ENDPOINT)
