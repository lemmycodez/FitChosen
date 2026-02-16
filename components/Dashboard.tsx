import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Dumbbell, 
  Flame, 
  Trophy, 
  Clock, 
  Calendar,
  TrendingUp,
  Award,
  Zap,
  Users,
  User,
  Settings,
  LogOut,
  ChevronDown,
  HelpCircle,
  Moon,
  Sun
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';

const Dashboard: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    weeklyWorkouts: 0,
    totalWorkouts: 0,
    currentStreak: 0,
    totalMinutes: 0,
    caloriesBurned: 0,
    achievements: 0
  });
  const [recentWorkouts, setRecentWorkouts] = useState<any[]>([]);
  const [todaysWorkout, setTodaysWorkout] = useState<any>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await fetchUserStats(currentUser.uid);
        await fetchRecentWorkouts(currentUser.uid);
        await fetchTodaysWorkout(currentUser.uid);
      } else {
        navigate('/auth');
      }
    });

    // Close menu when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      unsubscribe();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [navigate]);

  const fetchUserStats = async (userId: string) => {
    try {
      // This would come from Firestore - mock data for now
      setStats({
        weeklyWorkouts: 5,
        totalWorkouts: 47,
        currentStreak: 12,
        totalMinutes: 2150,
        caloriesBurned: 18500,
        achievements: 8
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchRecentWorkouts = async (userId: string) => {
    // Mock data - replace with Firestore query
    setRecentWorkouts([
      { id: 1, name: 'Upper Body Strength', date: '2024-02-13', duration: 45, calories: 350 },
      { id: 2, name: 'HIIT Cardio', date: '2024-02-12', duration: 30, calories: 400 },
      { id: 3, name: 'Leg Day', date: '2024-02-10', duration: 60, calories: 500 },
      { id: 4, name: 'Core & Abs', date: '2024-02-08', duration: 25, calories: 200 },
    ]);
  };

  const fetchTodaysWorkout = async (userId: string) => {
    setTodaysWorkout({
      name: 'Chest & Triceps',
      exercises: 6,
      duration: 50,
      calories: 380
    });
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    // In a real app, you'd apply this to the document
    document.documentElement.classList.toggle('dark');
  };

  const menuItems = [
    { icon: User, label: 'My Profile', onClick: () => navigate('/profile') },
    { icon: Settings, label: 'Settings', onClick: () => navigate('/settings') },
    { icon: HelpCircle, label: 'Help & Support', onClick: () => navigate('/help') },
    { icon: darkMode ? Sun : Moon, label: darkMode ? 'Light Mode' : 'Dark Mode', onClick: toggleDarkMode },
    { icon: LogOut, label: 'Logout', onClick: handleLogout, danger: true },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Activity className="animate-spin text-emerald-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Main Content - with padding for sidebar */}
      <div className="lg:ml-20">
        {/* Top Bar with User Menu */}
        <header className="bg-slate-800/50 border-b border-slate-700 p-4">
          <div className="flex justify-end items-center">
            {/* User Menu Dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl p-2 transition-all"
              >
                <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                  <User size={20} className="text-emerald-500" />
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-medium">{user.email?.split('@')[0]}</p>
                  <p className="text-xs text-slate-400">Free Account</p>
                </div>
                <ChevronDown size={18} className={`text-slate-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 z-50">
                  {menuItems.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        item.onClick();
                        setIsUserMenuOpen(false);
                      }}
                      className={`
                        w-full flex items-center gap-3 px-4 py-3 text-sm
                        hover:bg-slate-700 transition-colors
                        ${item.danger ? 'text-red-400 hover:bg-red-500/10' : 'text-white'}
                      `}
                    >
                      <item.icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 lg:p-8">
          {/* Welcome Header */}
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold mb-2">
              Welcome back, <span className="text-emerald-500">{user.email?.split('@')[0]}</span>
            </h1>
            <p className="text-slate-400">Ready to crush your fitness goals today?</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={Flame}
              value={stats.weeklyWorkouts}
              label="This Week"
              color="orange"
            />
            <StatCard
              icon={Trophy}
              value={stats.currentStreak}
              label="Day Streak"
              color="yellow"
            />
            <StatCard
              icon={Clock}
              value={stats.totalMinutes}
              label="Total Minutes"
              color="blue"
            />
            <StatCard
              icon={Zap}
              value={stats.caloriesBurned}
              label="Calories"
              color="green"
            />
          </div>

          {/* Today's Workout */}
          {todaysWorkout && (
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 mb-8">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-900/80 text-sm font-medium">TODAY'S WORKOUT</p>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">{todaysWorkout.name}</h2>
                  <div className="flex gap-4">
                    <span className="text-slate-900/80">{todaysWorkout.exercises} exercises</span>
                    <span className="text-slate-900/80">{todaysWorkout.duration} min</span>
                    <span className="text-slate-900/80">{todaysWorkout.calories} cal</span>
                  </div>
                </div>
                <button className="bg-slate-900 text-emerald-500 px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                  Start Workout
                </button>
              </div>
            </div>
          )}

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Recent Workouts */}
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Recent Workouts</h2>
                <button 
                  onClick={() => navigate('/workouts')}
                  className="text-emerald-500 text-sm hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {recentWorkouts.map((workout) => (
                  <div key={workout.id} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Dumbbell size={20} className="text-emerald-500" />
                      <div>
                        <p className="font-medium">{workout.name}</p>
                        <p className="text-xs text-slate-400">{workout.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{workout.duration} min</p>
                      <p className="text-xs text-emerald-500">{workout.calories} cal</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress Overview */}
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Progress Overview</h2>
                <button 
                  onClick={() => navigate('/progress')}
                  className="text-emerald-500 text-sm hover:underline"
                >
                  View Details
                </button>
              </div>
              
              <div className="space-y-6">
                <ProgressBar label="Weekly Goal" current={5} total={7} color="emerald" />
                <ProgressBar label="Monthly Workouts" current={18} total={30} color="blue" />
                <ProgressBar label="Strength Gain" current={65} total={100} color="purple" />
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <AchievementBadge icon={Trophy} label="7 Day Streak" earned />
                  <AchievementBadge icon={Flame} label="10 Workouts" earned />
                  <AchievementBadge icon={Award} label="1000 Cal" earned={false} />
                  <AchievementBadge icon={Zap} label="Personal Best" earned={false} />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <QuickActionButton 
              icon={Dumbbell} 
              label="Log Workout" 
              onClick={() => navigate('/workout-builder')}
            />
            <QuickActionButton 
              icon={Activity} 
              label="Track Weight" 
              onClick={() => navigate('/progress')}
            />
            <QuickActionButton 
              icon={Calendar} 
              label="Meal Log" 
              onClick={() => navigate('/nutrition')}
            />
            <QuickActionButton 
              icon={Users} 
              label="Community" 
              onClick={() => navigate('/community')}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Components (keep these the same)
const StatCard: React.FC<{ icon: any; value: number | string; label: string; color: string }> = 
  ({ icon: Icon, value, label, color }) => {
    const colors = {
      orange: 'bg-orange-500/20 text-orange-500',
      yellow: 'bg-yellow-500/20 text-yellow-500',
      blue: 'bg-blue-500/20 text-blue-500',
      green: 'bg-emerald-500/20 text-emerald-500'
    };
    
    return (
      <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700">
        <div className={`w-10 h-10 rounded-xl ${colors[color]} flex items-center justify-center mb-3`}>
          <Icon size={20} />
        </div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    );
  };

const ProgressBar: React.FC<{ label: string; current: number; total: number; color: string }> = 
  ({ label, current, total, color }) => {
    const percentage = (current / total) * 100;
    const colors = {
      emerald: 'bg-emerald-500',
      blue: 'bg-blue-500',
      purple: 'bg-purple-500'
    };
    
    return (
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">{label}</span>
          <span className="font-medium">{current}/{total}</span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className={`h-full ${colors[color]} rounded-full transition-all duration-500`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

const AchievementBadge: React.FC<{ icon: any; label: string; earned: boolean }> = 
  ({ icon: Icon, label, earned }) => (
    <div className={`p-3 rounded-xl text-center ${earned ? 'bg-emerald-500/20' : 'bg-slate-700/30 opacity-50'}`}>
      <Icon size={20} className={`mx-auto mb-2 ${earned ? 'text-emerald-500' : 'text-slate-500'}`} />
      <p className="text-xs">{label}</p>
    </div>
  );

const QuickActionButton: React.FC<{ icon: any; label: string; onClick: () => void }> = 
  ({ icon: Icon, label, onClick }) => (
    <button
      onClick={onClick}
      className="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl p-4 text-center transition-all hover:scale-105"
    >
      <Icon size={24} className="mx-auto mb-2 text-emerald-500" />
      <span className="text-sm font-medium">{label}</span>
    </button>
  );

export default Dashboard;