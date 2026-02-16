import React, { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Search, 
  Plus, 
  Filter, 
  Clock, 
  Flame, 
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  Play,
  ChevronDown
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

interface Workout {
  id: string;
  name: string;
  type: string;
  duration: number;
  calories: number;
  exercises: number;
  date: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

const WorkoutLibrary: React.FC = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [filteredWorkouts, setFilteredWorkouts] = useState<Workout[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const navigate = useNavigate();

  const workoutTypes = ['All', 'Strength', 'Cardio', 'HIIT', 'Yoga', 'CrossFit'];

  useEffect(() => {
    fetchWorkouts();
  }, []);

  useEffect(() => {
    filterWorkouts();
  }, [searchTerm, selectedType, workouts]);

  const fetchWorkouts = async () => {
    try {
      setLoading(true);
      const user = auth.currentUser;
      if (!user) return;

      // Mock data for now - replace with Firestore query
      const mockWorkouts: Workout[] = [
        {
          id: '1',
          name: 'Upper Body Strength',
          type: 'Strength',
          duration: 45,
          calories: 350,
          exercises: 8,
          date: '2024-02-13',
          difficulty: 'Intermediate'
        },
        {
          id: '2',
          name: 'HIIT Cardio Blast',
          type: 'HIIT',
          duration: 30,
          calories: 400,
          exercises: 6,
          date: '2024-02-12',
          difficulty: 'Advanced'
        },
        {
          id: '3',
          name: 'Leg Day',
          type: 'Strength',
          duration: 60,
          calories: 500,
          exercises: 10,
          date: '2024-02-10',
          difficulty: 'Intermediate'
        },
        {
          id: '4',
          name: 'Morning Yoga Flow',
          type: 'Yoga',
          duration: 25,
          calories: 150,
          exercises: 15,
          date: '2024-02-09',
          difficulty: 'Beginner'
        },
        {
          id: '5',
          name: 'CrossFit WOD',
          type: 'CrossFit',
          duration: 40,
          calories: 450,
          exercises: 5,
          date: '2024-02-08',
          difficulty: 'Advanced'
        },
        {
          id: '6',
          name: 'Core Crusher',
          type: 'Strength',
          duration: 20,
          calories: 200,
          exercises: 8,
          date: '2024-02-07',
          difficulty: 'Beginner'
        }
      ];

      setWorkouts(mockWorkouts);
      setFilteredWorkouts(mockWorkouts);
    } catch (error) {
      console.error('Error fetching workouts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterWorkouts = () => {
    let filtered = workouts;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(w => 
        w.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (selectedType !== 'All') {
      filtered = filtered.filter(w => w.type === selectedType);
    }

    setFilteredWorkouts(filtered);
  };

  const handleDeleteWorkout = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this workout?')) {
      try {
        // In real app: await deleteDoc(doc(db, 'workouts', id));
        setWorkouts(workouts.filter(w => w.id !== id));
        setMenuOpen(null);
      } catch (error) {
        console.error('Error deleting workout:', error);
      }
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case 'Beginner': return 'text-green-500 bg-green-500/10';
      case 'Intermediate': return 'text-yellow-500 bg-yellow-500/10';
      case 'Advanced': return 'text-red-500 bg-red-500/10';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <Dumbbell className="animate-spin text-emerald-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="lg:ml-20">
        {/* Header */}
        <div className="bg-slate-800/50 border-b border-slate-700 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Workout Library</h1>
              <p className="text-slate-400 mt-1">Manage and track your workouts</p>
            </div>
            <button
              onClick={() => navigate('/workout-builder')}
              className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-colors"
            >
              <Plus size={20} />
              New Workout
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              <input
                type="text"
                placeholder="Search workouts..."
                className="w-full bg-slate-800 border border-slate-700 pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-slate-800 border border-slate-700 px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-slate-700 transition-colors"
            >
              <Filter size={20} />
              Filters
              <ChevronDown size={16} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              {workoutTypes.map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedType === type
                      ? 'bg-emerald-500 text-slate-900'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Workouts Grid */}
        <div className="p-6">
          {filteredWorkouts.length === 0 ? (
            <div className="text-center py-12">
              <Dumbbell size={48} className="mx-auto text-slate-700 mb-4" />
              <h3 className="text-xl font-bold mb-2">No workouts found</h3>
              <p className="text-slate-400 mb-6">Create your first workout to get started</p>
              <button
                onClick={() => navigate('/workout-builder')}
                className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2"
              >
                <Plus size={20} />
                Create Workout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredWorkouts.map((workout) => (
                <div
                  key={workout.id}
                  className="bg-slate-800 border border-slate-700 rounded-2xl p-6 hover:border-emerald-500/50 transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <Dumbbell size={24} className="text-emerald-500" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{workout.name}</h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(workout.difficulty)}`}>
                          {workout.difficulty}
                        </span>
                      </div>
                    </div>
                    
                    {/* Options Menu */}
                    <div className="relative">
                      <button
                        onClick={() => setMenuOpen(menuOpen === workout.id ? null : workout.id)}
                        className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                      >
                        <MoreVertical size={18} className="text-slate-400" />
                      </button>
                      
                      {menuOpen === workout.id && (
                        <div className="absolute right-0 mt-2 w-48 bg-slate-700 border border-slate-600 rounded-xl shadow-2xl py-2 z-10">
                          <button
                            onClick={() => {
                              navigate(`/workout-builder?id=${workout.id}`);
                              setMenuOpen(null);
                            }}
                            className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-600"
                          >
                            <Edit size={16} />
                            Edit Workout
                          </button>
                          <button
                            onClick={() => handleDeleteWorkout(workout.id)}
                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 size={16} />
                            Delete Workout
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-slate-700/30 rounded-lg p-2 text-center">
                      <Clock size={16} className="mx-auto mb-1 text-emerald-500" />
                      <span className="text-xs text-slate-400">{workout.duration} min</span>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-2 text-center">
                      <Flame size={16} className="mx-auto mb-1 text-emerald-500" />
                      <span className="text-xs text-slate-400">{workout.calories} cal</span>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-2 text-center">
                      <Dumbbell size={16} className="mx-auto mb-1 text-emerald-500" />
                      <span className="text-xs text-slate-400">{workout.exercises} ex</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-slate-400 mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar size={14} />
                      <span>{workout.date}</span>
                    </div>
                    <span className="px-2 py-1 bg-slate-700 rounded-lg text-xs">{workout.type}</span>
                  </div>

                  <button className="w-full bg-emerald-500/10 text-emerald-500 py-2 rounded-xl font-medium hover:bg-emerald-500/20 transition-colors flex items-center justify-center gap-2">
                    <Play size={16} />
                    Start Workout
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutLibrary;