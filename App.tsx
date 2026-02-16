import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import WorkoutBuilder from './components/WorkoutBuilder';
import WorkoutLibrary from './components/WorkoutLibrary';
import ExerciseLibrary from './components/ExerciseLibrary';
import ProgressTracker from './components/ProgressTracker';
import NutritionTracker from './components/NutritionTracker';
import SocialFeed from './components/SocialFeed';
import Challenges from './components/Challenges';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import Navigation from './components/Navigation';
import OverlayKiller from './components/OverlayKiller';
import './index.css';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <OverlayKiller />
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/*"
          element={
            <div className="flex">
              <Navigation isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/workouts" element={<WorkoutLibrary />} />
                  <Route path="/workout-builder" element={<WorkoutBuilder />} />
                  <Route path="/exercises" element={<ExerciseLibrary />} />
                  <Route path="/progress" element={<ProgressTracker />} />
                  <Route path="/nutrition" element={<NutritionTracker />} />
                  <Route path="/community" element={<SocialFeed />} />
                  <Route path="/challenges" element={<Challenges />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/settings" element={<Settings />} />
                </Routes>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;