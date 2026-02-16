
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, X, Loader2, Dumbbell, Zap, Edit2 } from 'lucide-react';
import { collection, addDoc, query, where, getDocs, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Workout, Exercise, Set } from '../types';
import { POPULAR_EXERCISES, CALISTHENICS_PROGRESSIONS } from '../constants';

interface WorkoutLogProps {
  user: any;
}

const WorkoutLog: React.FC<WorkoutLogProps> = ({ user }) => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'weights' | 'calisthenics'>('weights');
  const [newWorkout, setNewWorkout] = useState<Partial<Workout>>({
    name: 'New Session',
    type: 'hybrid',
    exercises: []
  });

  useEffect(() => {
    fetchWorkouts();
  }, [user.uid]);

  const fetchWorkouts = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'workouts'), 
        where('userId', '==', user.uid),
        orderBy('date', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const workoutData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Workout[];
      setWorkouts(workoutData);
    } catch (err) {
      console.error("Error fetching workouts", err);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (workout: Workout) => {
    setNewWorkout({ ...workout });
    setEditingId(workout.id);
    setIsAdding(true);
  };

  const addExercise = (name: string) => {
    const exercise: Exercise = {
      id: Date.now().toString(),
      name,
      sets: [{ reps: 0, weight: 0, rpe: 7 }]
    };
    setNewWorkout(prev => ({
      ...prev,
      exercises: [...(prev.exercises || []), exercise]
    }));
  };

  const addSet = (exerciseId: string) => {
    setNewWorkout(prev => ({
      ...prev,
      exercises: prev.exercises?.map(ex => 
        ex.id === exerciseId 
          ? { ...ex, sets: [...ex.sets, { reps: 0, weight: 0, rpe: 7 }] }
          : ex
      )
    }));
  };

  const removeExercise = (exerciseId: string) => {
    setNewWorkout(prev => ({
      ...prev,
      exercises: prev.exercises?.filter(ex => ex.id !== exerciseId)
    }));
  };

  const updateSet = (exerciseId: string, setIndex: number, field: keyof Set, value: number) => {
    setNewWorkout(prev => ({
      ...prev,
      exercises: prev.exercises?.map(ex => 
        ex.id === exerciseId 
          ? { 
              ...ex, 
              sets: ex.sets.map((s, i) => i === setIndex ? { ...s, [field]: value } : s) 
            }
          : ex
      )
    }));
  };

  const saveWorkout = async () => {
    if (!newWorkout.exercises?.length) return;
    setSaving(true);
    try {
      const workoutData = {
        userId: user.uid,
        date: newWorkout.date || Date.now(),
        name: newWorkout.name || 'Session',
        type: newWorkout.type as any,
        exercises: newWorkout.exercises as Exercise[]
      };

      if (editingId) {
        await updateDoc(doc(db, 'workouts', editingId), workoutData);
        setWorkouts(workouts.map(w => w.id === editingId ? { id: editingId, ...workoutData } : w));
      } else {
        const docRef = await addDoc(collection(db, 'workouts'), workoutData);
        setWorkouts([{ id: docRef.id, ...workoutData }, ...workouts]);
      }

      setIsAdding(false);
      setEditingId(null);
      setNewWorkout({ name: 'New Session', type: 'hybrid', exercises: [] });
    } catch (err) {
      console.error("Error saving workout", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this session?")) return;
    try {
      await deleteDoc(doc(db, 'workouts', id));
      setWorkouts(workouts.filter(w => w.id !== id));
    } catch (err) {
      console.error("Error deleting", err);
    }
  };

  if (isAdding) {
    return (
      <div className="p-4 space-y-6 pb-24 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center">
          <button onClick={() => { setIsAdding(false); setEditingId(null); }} className="text-slate-400 p-2"><X /></button>
          <h2 className="text-xl font-bold">{editingId ? 'Edit Session' : 'New Session'}</h2>
          <button 
            disabled={saving}
            onClick={saveWorkout} 
            className="text-emerald-500 font-bold flex items-center gap-1 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} SAVE
          </button>
        </div>

        <div className="space-y-4">
          <input 
            type="text"
            className="w-full bg-slate-800 border border-slate-700 p-4 rounded-2xl focus:outline-none focus:border-emerald-500 text-lg font-bold"
            value={newWorkout.name}
            onChange={e => setNewWorkout({...newWorkout, name: e.target.value})}
            placeholder="Workout Name"
          />

          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button 
              onClick={() => setActiveCategory('weights')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${activeCategory === 'weights' ? 'bg-slate-700 text-emerald-400 shadow-sm' : 'text-slate-500'}`}
            >
              <Dumbbell size={14} /> WEIGHTS
            </button>
            <button 
              onClick={() => setActiveCategory('calisthenics')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${activeCategory === 'calisthenics' ? 'bg-slate-700 text-emerald-400 shadow-sm' : 'text-slate-500'}`}
            >
              <Zap size={14} /> SKILLS
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {activeCategory === 'weights' ? (
              POPULAR_EXERCISES.map(ex => (
                <button 
                  key={ex}
                  onClick={() => addExercise(ex)}
                  className="whitespace-nowrap bg-slate-800 border border-slate-700 px-4 py-2 rounded-full text-xs font-bold hover:border-emerald-500 transition-colors"
                >
                  + {ex}
                </button>
              ))
            ) : (
              Object.keys(CALISTHENICS_PROGRESSIONS).map(cat => (
                <button 
                  key={cat}
                  onClick={() => addExercise((CALISTHENICS_PROGRESSIONS as any)[cat][0])}
                  className="whitespace-nowrap bg-slate-800 border border-slate-700 px-4 py-2 rounded-full text-xs font-bold hover:border-emerald-500 transition-colors"
                >
                  + {cat}
                </button>
              ))
            )}
          </div>

          <div className="space-y-4">
            {newWorkout.exercises?.map((ex) => (
              <div key={ex.id} className="bg-slate-800 rounded-2xl border border-slate-700 p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-emerald-400">{ex.name}</h4>
                  <button onClick={() => removeExercise(ex.id)} className="text-slate-600 hover:text-red-400">
                    <Trash2 size={16} />
                  </button>
                </div>
                
                <div className="grid grid-cols-4 text-[10px] text-slate-500 uppercase font-black text-center tracking-widest">
                  <span>Set</span>
                  <span>Kg</span>
                  <span>Reps</span>
                  <span>RPE</span>
                </div>

                {ex.sets.map((set, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2">
                    <div className="flex items-center justify-center bg-slate-900 rounded-lg text-slate-500 font-black text-sm">{i+1}</div>
                    <input 
                      type="number" 
                      className="bg-slate-900 border border-slate-700 p-2 rounded-lg text-center font-bold" 
                      value={set.weight}
                      onChange={(e) => updateSet(ex.id, i, 'weight', parseFloat(e.target.value) || 0)}
                    />
                    <input 
                      type="number" 
                      className="bg-slate-900 border border-slate-700 p-2 rounded-lg text-center font-bold" 
                      value={set.reps}
                      onChange={(e) => updateSet(ex.id, i, 'reps', parseInt(e.target.value) || 0)}
                    />
                    <input 
                      type="number" 
                      className="bg-slate-900 border border-slate-700 p-2 rounded-lg text-center font-bold text-emerald-500" 
                      value={set.rpe}
                      onChange={(e) => updateSet(ex.id, i, 'rpe', parseInt(e.target.value) || 7)}
                    />
                  </div>
                ))}

                <button 
                  onClick={() => addSet(ex.id)}
                  className="w-full py-3 bg-slate-900/50 border border-dashed border-slate-700 rounded-xl text-slate-500 text-xs font-bold"
                >
                  + ADD SET
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Workouts</h2>
        <button 
          onClick={() => { setIsAdding(true); setEditingId(null); setNewWorkout({ name: 'New Session', type: 'hybrid', exercises: [] }); }}
          className="bg-emerald-500 text-slate-900 px-5 py-2.5 rounded-xl font-black text-xs tracking-widest flex items-center gap-2"
        >
          <Plus size={16} /> NEW SESSION
        </button>
      </div>

      <div className="space-y-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-500" size={32} /></div>
        ) : workouts.length === 0 ? (
          <div className="text-center py-16 text-slate-500">No sessions logged yet.</div>
        ) : (
          workouts.map(w => (
            <div key={w.id} className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-100">{w.name}</h3>
                  <p className="text-xs font-bold text-slate-500 uppercase">
                    {new Date(w.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(w)} className="p-2 text-slate-400 hover:text-emerald-500 transition-colors">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(w.id)} className="p-2 text-slate-400 hover:text-red-400 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {w.exercises.map(ex => (
                  <div key={ex.id} className="flex justify-between items-center bg-slate-900/40 p-3 rounded-xl">
                    <span className="text-sm font-semibold text-slate-300">{ex.name}</span>
                    <span className="text-[10px] text-slate-500">{ex.sets.length} Sets</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WorkoutLog;
