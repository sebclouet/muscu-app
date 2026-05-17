import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Home({ onSelectSession }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    const { data } = await supabase
      .from('sessions')
      .select('*')
      .order('date', { ascending: false })
      .limit(20)
    setSessions(data || [])
    setLoading(false)
  }

  const createSession = async () => {
    const { data, error } = await supabase
      .from('sessions')
      .insert({ date: new Date().toISOString().split('T')[0] })
      .select()
      .single()
    if (!error) onSelectSession(data.id)
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T12:00:00')
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  }

  return (
    <div className="max-w-lg mx-auto p-4 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 mt-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">💪 Muscu</h1>
          <p className="text-sm text-gray-500">Séba & Marjo</p>
        </div>
        <button
          onClick={createSession}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold shadow-sm active:scale-95 transition-transform"
        >
          + Nouvelle séance
        </button>
      </div>

      {/* Sessions list */}
      {loading ? (
        <p className="text-gray-400 text-center mt-12">Chargement...</p>
      ) : sessions.length === 0 ? (
        <div className="text-center mt-16">
          <p className="text-4xl mb-3">🏋️</p>
          <p className="text-gray-500 font-medium">Aucune séance pour l'instant</p>
          <p className="text-gray-400 text-sm mt-1">Lance ta première séance !</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">
            Séances récentes
          </h2>
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className="w-full bg-white rounded-xl p-4 shadow-sm text-left flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-gray-800 capitalize">
                  {formatDate(session.date)}
                </p>
                {session.notes && (
                  <p className="text-sm text-gray-400 mt-0.5">{session.notes}</p>
                )}
              </div>
              <span className="text-gray-300 text-lg">›</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}