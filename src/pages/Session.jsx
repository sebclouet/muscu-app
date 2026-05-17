import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import ExercisePicker from '../components/ExercisePicker'

export default function Session({ sessionId, onBack }) {
  const [session, setSession] = useState(null)
  const [sessionExercises, setSessionExercises] = useState([])
  const [showPicker, setShowPicker] = useState(false)

  useEffect(() => {
    fetchSession()
    fetchSessionExercises()
  }, [sessionId])

  const fetchSession = async () => {
    const { data } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single()
    setSession(data)
  }

  const fetchSessionExercises = async () => {
    const { data } = await supabase
      .from('session_exercises')
      .select('*, sets(*)')
      .eq('session_id', sessionId)
      .order('order_index')
    setSessionExercises(data || [])
  }

  const addExercise = async (exerciseName, muscleGroup) => {
    const { data } = await supabase
      .from('session_exercises')
      .insert({
        session_id: sessionId,
        exercise_name: exerciseName,
        muscle_group: muscleGroup,
        order_index: sessionExercises.length,
      })
      .select()
      .single()

    if (data) {
      await supabase.from('sets').insert({
        session_exercise_id: data.id,
        set_number: 1,
      })
      fetchSessionExercises()
    }
    setShowPicker(false)
  }

  const addSet = async (sessionExerciseId, currentCount) => {
    await supabase.from('sets').insert({
      session_exercise_id: sessionExerciseId,
      set_number: currentCount + 1,
    })
    fetchSessionExercises()
  }

  const updateSet = async (setId, field, value) => {
    await supabase
      .from('sets')
      .update({ [field]: value === '' ? null : Number(value) })
      .eq('id', setId)
  }

  const deleteExercise = async (sessionExerciseId) => {
    await supabase.from('session_exercises').delete().eq('id', sessionExerciseId)
    fetchSessionExercises()
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '...'
    const date = new Date(dateStr + 'T12:00:00')
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  }

  return (
    <div className="max-w-lg mx-auto p-4 pb-28">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 mt-2">
        <button onClick={onBack} className="text-blue-600 font-medium text-sm">
          ← Retour
        </button>
        <h2 className="text-lg font-bold text-gray-800 capitalize">
          {session ? formatDate(session.date) : '...'}
        </h2>
      </div>

      {/* Exercises */}
      <div className="space-y-4">
        {sessionExercises.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <p className="text-3xl mb-2">🏋️</p>
            <p>Ajoute ton premier exercice !</p>
          </div>
        )}
        {sessionExercises.map((ex) => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            onAddSet={() => addSet(ex.id, ex.sets?.length || 0)}
            onUpdateSet={updateSet}
            onDelete={() => deleteExercise(ex.id)}
          />
        ))}
      </div>

      {/* Add exercise button */}
      <button
        onClick={() => setShowPicker(true)}
        className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl font-semibold shadow-sm active:scale-95 transition-transform"
      >
        + Ajouter un exercice
      </button>

      {showPicker && (
        <ExercisePicker
          onSelect={addExercise}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  )
}

function ExerciseCard({ exercise, onAddSet, onUpdateSet, onDelete }) {
  const sets = [...(exercise.sets || [])].sort((a, b) => a.set_number - b.set_number)
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      {/* Exercise header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-bold text-gray-800">{exercise.exercise_name}</h3>
          {exercise.muscle_group && (
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full mt-1 inline-block">
              {exercise.muscle_group}
            </span>
          )}
        </div>
        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-gray-300 text-xl hover:text-red-400 transition-colors"
          >
            ×
          </button>
        ) : (
          <div className="flex gap-2 items-center">
            <span className="text-xs text-gray-500">Supprimer ?</span>
            <button onClick={onDelete} className="text-xs text-red-500 font-semibold">Oui</button>
            <button onClick={() => setConfirmDelete(false)} className="text-xs text-gray-400">Non</button>
          </div>
        )}
      </div>

      {/* Sets table */}
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs">
            <th className="text-left pb-2 w-8 text-gray-400">#</th>
            <th className="text-center pb-2 text-blue-500 font-semibold">Séba</th>
            <th className="text-center pb-2 text-pink-500 font-semibold">Marjo</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {sets.map((set) => (
            <SetRow key={set.id} set={set} onUpdate={onUpdateSet} />
          ))}
        </tbody>
      </table>

      <button
        onClick={onAddSet}
        className="mt-3 text-sm text-blue-500 font-medium"
      >
        + Série
      </button>
    </div>
  )
}

function SetRow({ set, onUpdate }) {
  const [seba, setSeba] = useState({
    weight: set.seba_weight ?? '',
    reps: set.seba_reps ?? '',
  })
  const [marjo, setMarjo] = useState({
    weight: set.marjo_weight ?? '',
    reps: set.marjo_reps ?? '',
  })

  const handleBlur = (person, field, value) => {
    onUpdate(set.id, `${person}_${field}`, value)
  }

  return (
    <tr>
      <td className="py-2 text-gray-400 font-medium text-xs">{set.set_number}</td>
      <td className="py-2">
        <div className="flex items-center gap-1 justify-center">
          <input
            type="number"
            inputMode="decimal"
            placeholder="kg"
            value={seba.weight}
            onChange={(e) => setSeba((p) => ({ ...p, weight: e.target.value }))}
            onBlur={(e) => handleBlur('seba', 'weight', e.target.value)}
            className="w-14 text-center border border-gray-200 rounded-lg py-1.5 text-sm focus:outline-none focus:border-blue-400"
          />
          <span className="text-gray-300">×</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder="rép"
            value={seba.reps}
            onChange={(e) => setSeba((p) => ({ ...p, reps: e.target.value }))}
            onBlur={(e) => handleBlur('seba', 'reps', e.target.value)}
            className="w-12 text-center border border-gray-200 rounded-lg py-1.5 text-sm focus:outline-none focus:border-blue-400"
          />
        </div>
      </td>
      <td className="py-2">
        <div className="flex items-center gap-1 justify-center">
          <input
            type="number"
            inputMode="decimal"
            placeholder="kg"
            value={marjo.weight}
            onChange={(e) => setMarjo((p) => ({ ...p, weight: e.target.value }))}
            onBlur={(e) => handleBlur('marjo', 'weight', e.target.value)}
            className="w-14 text-center border border-gray-200 rounded-lg py-1.5 text-sm focus:outline-none focus:border-blue-400"
          />
          <span className="text-gray-300">×</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder="rép"
            value={marjo.reps}
            onChange={(e) => setMarjo((p) => ({ ...p, reps: e.target.value }))}
            onBlur={(e) => handleBlur('marjo', 'reps', e.target.value)}
            className="w-12 text-center border border-gray-200 rounded-lg py-1.5 text-sm focus:outline-none focus:border-blue-400"
          />
        </div>
      </td>
    </tr>
  )
}