import { useState } from 'react'
import Home from './pages/Home'
import Session from './pages/Session'

export default function App() {
  const [page, setPage] = useState('home')
  const [currentSessionId, setCurrentSessionId] = useState(null)

  const goToSession = (sessionId) => {
    setCurrentSessionId(sessionId)
    setPage('session')
  }

  const goHome = () => {
    setPage('home')
    setCurrentSessionId(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {page === 'home' && <Home onSelectSession={goToSession} />}
      {page === 'session' && <Session sessionId={currentSessionId} onBack={goHome} />}
    </div>
  )
}