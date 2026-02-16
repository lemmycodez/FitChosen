import React, { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Save, 
  Plus, 
  Trash2, 
  Clock, 
  Flame,
  ChevronDown,
  X,
  GripVertical
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, addDoc, updateDoc, doc, getDoc } from 'firebase/firestore';
import { useNavigate, useSearchParams } from 'react-router-dom';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  notes: string;
}

const WorkoutBuilder: React.FC = () => {
  const [searchParams] = useSearchParams();
  const workoutId = searchParams.get('id');
  
  const [workoutName, setWorkoutName] = useState('');
  const [workoutType, setWorkoutType] = useState('Strength');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [saving, setSaving] = useState(false);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  
  const navigate = useNavigate();

  const workoutTypes = ['Strength', 'Cardio', 'HIIT', 'Yoga', 'CrossFit'];
  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];

  // Exercise database (mock)
  const exerciseDatabase = [
    'Bench Press', 'Squat', 'Deadlift', 'Shoulder Press', 'Pull Up',
    'Barbell Row', 'Dumbbell Curl', 'Tricep Extension', 'Leg Press',
    'Lunges', 'Push Up', 'Plank', 'Burpees', 'Mountain Climbers',
    'Jumping Jacks', 'Russian Twist', 'Lat Pulldown', 'Cable Row'
  ];

  useEffect(() => {
    if (workoutId) {
      fetchWorkout();
    }
  }, [workoutId]);

  const fetchWorkout = async () => {
    try {
      // Mock data for now - replace with Firestore
      if (workoutId === '1') {
        setWorkoutName('Upper Body Strength');
        setWorkoutType('Strength');
        setDifficulty('Intermediate');
        setExercises([
          { id: '1', name: 'Bench Press', sets: 4, reps: 10, weight: 60, notes: '' },
          { id: '2', name: 'Pull Up', sets: 3, reps: 8, weight: 0, notes: 'Use assisted if needed' },
          { id: '3', name: 'Shoulder Press', sets: 3, reps: 12, weight: 20, notes: '' },
        ]);
      }
    } catch (error) {
      console.error('Error fetching workout:', error);
    }
  };

  const addExercise = (exerciseName: string) => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: exerciseName,
      sets: 3,
      reps: 10,
      weight: 0,
      notes: ''
    };
    setExercises([...exercises, newExercise]);
    setShowExerciseSelector(false);
  };

  const updateExercise = (id: string, field: keyof Exercise, value: string | number) => {
    setExercises(exercises.map(ex => 
      ex.id === id ? { ...ex, [field]: value } : ex
    ));
  };

  const removeExercise = (id: string) => {
    setExercises(exercises.filter(ex => ex.id !== id));
  };

  const calculateTotalStats = () => {
    const totalExercises = exercises.length;
    const estimatedDuration = totalExercises * 5; // Rough estimate
    const estimatedCalories = totalExercises * 40; // Rough estimate
    
    return { totalExercises, estimatedDuration, estimatedCalories };
  };

  const handleSaveWorkout = async () => {
    if (!workoutName.trim()) {
      alert('Please enter a workout name');
      return;
    }

    if (exercises.length === 0) {
      alert('Add at least one exercise');
      return;
    }

    setSaving(true);
    try {
      const workoutData = {
        name: workoutName,
        type: workoutType,
        difficulty,
        exercises,
        date: new Date().toISOString().split('T')[0],
        userId: auth.currentUser?.uid,
        ...calculateTotalStats()
      };

      if (workoutId) {
        // Update existing workout
        // await updateDoc(doc(db, 'workouts', workoutId), workoutData);
        console.log('Updating workout:', workoutData);
      } else {
        // Create new workout
        // await addDoc(collection(db, 'workouts'), workoutData);
        console.log('Creating workout:', workoutData);
      }

      navigate('/workouts');
    } catch (error) {
      console.error('Error saving workout:', error);
      alert('Failed to save workout');
    } finally {
      setSaving(false);
    }
  };

  const stats = calculateTotalStats();

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="lg:ml-20">
        {/* Header */}
        <div className="bg-slate-800/50 border-b border-slate-700 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">
                {workoutId ? 'Edit Workout' : 'Build Your Workout'}
              </h1>
              <p className="text-slate-400 mt-1">
                {workoutId ? 'Modify your workout routine' : 'Create a custom workout routine'}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/workouts')}
                className="border border-slate-700 px-6 py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveWorkout}
                disabled={saving}
                className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-colors disabled:opacity-50"
              >
                <Save size={20} />
                {saving ? 'Saving...' : 'Save Workout'}
              </button>
            </div>
          </div>
        </div>

        {/* Workout Details */}
        <div className="p-6">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Workout Info */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-4">Workout Details</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Workout Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Upper Body Strength"
                      className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500"
                      value={workoutName}
                      onChange={(e) => setWorkoutName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Workout Type</label>
                    <select
                      className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500"
                      value={workoutType}
                      onChange={(e) => setWorkoutType(e.target.value)}
                    >
                      {workoutTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Difficulty</label>
                    <select
                      className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500"
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                    >
                      {difficulties.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Stats Preview */}
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-4">Workout Stats</h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Exercises</span>
                    <span className="font-bold">{stats.totalExercises}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Est. Duration</span>
                    <span className="font-bold">{stats.estimatedDuration} min</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Est. Calories</span>
                    <span className="font-bold">{stats.estimatedCalories}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Exercises */}
            <div className="lg:col-span-2">
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">Exercises</h2>
                  <button
                    onClick={() => setShowExerciseSelector(true)}
                    className="bg-emerald-500 text-slate-900 px-4 py-2 rounded-lg font-medium flex items-center gap-2 text-sm"
                  >
                    <Plus size={16} />
                    Add Exercise
                  </button>
                </div>

                {exercises.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-700 rounded-xl">
                    <Dumbbell size={40} className="mx-auto text-slate-600 mb-3" />
                    <p className="text-slate-400">No exercises added yet</p>
                    <button
                      onClick={() => setShowExerciseSelector(true)}
                      className="text-emerald-500 mt-2 hover:underline"
                    >
                      Add your first exercise
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {exercises.map((exercise, index) => (
                      <div key={exercise.id} className="bg-slate-700/30 border border-slate-600 rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <GripVertical size={18} className="text-slate-500 cursor-move" />
                          <span className="font-medium">{index + 1}. {exercise.name}</span>
                          <button
                            onClick={() => removeExercise(exercise.id)}
                            className="ml-auto text-red-400 hover:text-red-300"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 ml-8">
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Sets</label>
                            <input
                              type="number"
                              min="1"
                              className="w-full bg-slate-800 border border-slate-600 px-3 py-2 rounded-lg text-sm"
                              value={exercise.sets}
                              onChange={(e) => updateExercise(exercise.id, 'sets', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Reps</label>
                            <input
                              type="number"
                              min="1"
                              className="w-full bg-slate-800 border border-slate-600 px-3 py-2 rounded-lg text-sm"
                              value={exercise.reps}
                              onChange={(e) => updateExercise(exercise.id, 'reps', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Weight (kg)</label>
                            <input
                              type="number"
                              min="0"
                              className="w-full bg-slate-800 border border-slate-600 px-3 py-2 rounded-lg text-sm"
                              value={exercise.weight}
                              onChange={(e) => updateExercise(exercise.id, 'weight', parseInt(e.target.value) || 0)}
                            />
                          </div>
                        </div>
                        
                        <div className="mt-2 ml-8">
                          <input
                            type="text"
                            placeholder="Notes (optional)"
                            className="w-full bg-slate-800 border border-slate-600 px-3 py-2 rounded-lg text-sm"
                            value={exercise.notes}
                            onChange={(e) => updateExercise(exercise.id, 'notes', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise Selector Modal */}
      {showExerciseSelector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <h3 className="text-xl font-bold">Select Exercise</h3>
              <button
                onClick={() => setShowExerciseSelector(false)}
                className="p-2 hover:bg-slate-700 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <div className="space-y-2">
                {exerciseDatabase.map((exercise, index) => (
                  <button
                    key={index}
                    onClick={() => addExercise(exercise)}
                    className="w-full text-left p-3 hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    {exercise}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkoutBuilder;