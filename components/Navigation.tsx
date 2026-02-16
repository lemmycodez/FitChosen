import React from 'react';
import { 
  Home, 
  Dumbbell, 
  Calendar, 
  Activity, 
  User, 
  TrendingUp, 
  Users, 
  Award, 
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

interface NavigationProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ isOpen, toggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/workouts', icon: Dumbbell, label: 'Workouts' },
    { path: '/exercises', icon: Activity, label: 'Exercises' },
    { path: '/progress', icon: TrendingUp, label: 'Progress' },
    { path: '/nutrition', icon: Calendar, label: 'Nutrition' },
    { path: '/community', icon: Users, label: 'Community' },
    { path: '/challenges', icon: Award, label: 'Challenges' },
    { path: '/profile', icon: User, label: 'Profile' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 bg-slate-800 p-2 rounded-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full bg-slate-800 border-r border-slate-700 z-40
        transition-all duration-300 overflow-y-auto
        ${isOpen ? 'w-64' : 'w-20'}
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-4">
          {/* Logo */}
          <div className={`flex items-center gap-2 mb-8 ${!isOpen && 'lg:justify-center'}`}>
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <Dumbbell size={20} className="text-slate-900" />
            </div>
            {isOpen && <span className="font-bold text-xl">FitChosen</span>}
          </div>

          {/* Menu Items */}
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    if (window.innerWidth < 1024) toggleSidebar();
                  }}
                  className={`
                    w-full flex items-center gap-3 p-3 rounded-xl transition-all
                    ${isActive(item.path) 
                      ? 'bg-emerald-500 text-slate-900' 
                      : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                    }
                    ${!isOpen && 'lg:justify-center'}
                  `}
                >
                  <Icon size={20} />
                  {isOpen && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`
              w-full flex items-center gap-3 p-3 rounded-xl text-red-400 hover:bg-red-500/10 
              transition-all mt-8
              ${!isOpen && 'lg:justify-center'}
            `}
          >
            <LogOut size={20} />
            {isOpen && <span>Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Navigation;