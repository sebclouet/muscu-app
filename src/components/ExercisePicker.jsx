import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function ExercisePicker({ onSelect, onClose }) {
  const [exercises, setExercises] = useState([])
  const [search, setSearch] = useState('')
  const [customName, setCustomName] = useState('')

  useEffect(() => {
    supabase
      .from('exercises')
      .select('*')
      .order('muscle_group')
      .then(({ data }) => setExercises(data || []))
  }, [])

  const filtered = exercises.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = filtered.reduce((acc, ex) => {
    const group = ex.muscle_group || 'Autres'
    if (!acc[group]) acc[group] = []
    acc[group].push(ex)
    return acc
  }, {})

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex-shrink-0">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-lg text-gray-800">Choisir un exercice</h3>
            <button
              onClick={onClose}
              className="text-gray-400 text-xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
            >
              ×
            </button>
          </div>
          <input
            type="text"
            placeholder="Rechercher un exercice..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-400"
            autoFocus
          />
        </div>

        {/* List */}
        <div className="overflow-y-auto flex-1 p-4 space-y-5">
          {Object.entries(grouped).map(([group, exs]) => (
            <div key={group}>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">
                {group}
              </h4>
              <div className="space-y-1">
                {exs.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => onSelect(ex.name, ex.muscle_group)}
                    className="w-full text-left px-4 py-2.5 rounded-xl hover:bg-blue-50 active:bg-blue-100 font-medium text-gray-700 transition-colors"
                  >
                    {ex.name}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Custom exercise */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">
              Exercice personnalisé
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nom de l'exercice..."
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' && customName && onSelect(customName, null)
                }
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-400"
              />
              <button
                onClick={() => customName && onSelect(customName, null)}
                disabled={!customName}
                className="bg-blue-600 disabled:bg-gray-200 text-white px-4 rounded-xl font-semibold transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}