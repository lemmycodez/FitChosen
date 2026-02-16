import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Calendar, 
  Ruler, 
  Weight, 
  Target, 
  Dumbbell,
  Camera,
  Edit2,
  Save,
  X,
  Award,
  Trophy,
  Flame,
  TrendingUp,
  Activity
} from 'lucide-react';
import { auth, db, storage } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';

interface UserProfile {
  displayName: string;
  email: string;
  photoURL: string;
  age: number;
  height: number;
  weight: number;
  fitnessLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  goals: string[];
  joinDate: string;
  totalWorkouts: number;
  totalMinutes: number;
  achievements: number;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Mock data for now - replace with Firestore
      const mockProfile: UserProfile = {
        displayName: user.displayName || user.email?.split('@')[0] || 'User',
        email: user.email || '',
        photoURL: user.photoURL || '',
        age: 28,
        height: 175,
        weight: 75,
        fitnessLevel: 'Intermediate',
        goals: ['Build Muscle', 'Increase Strength', 'Improve Endurance'],
        joinDate: '2024-01-15',
        totalWorkouts: 47,
        totalMinutes: 2150,
        achievements: 8
      };

      setProfile(mockProfile);
      setEditedProfile(mockProfile);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const user = auth.currentUser;
      if (!user) return;

      const storageRef = ref(storage, `profiles/${user.uid}`);
      await uploadBytes(storageRef, file);
      const photoURL = await getDownloadURL(storageRef);
      
      await updateProfile(user, { photoURL });
      setProfile(prev => prev ? { ...prev, photoURL } : null);
      setEditedProfile(prev => ({ ...prev, photoURL }));
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Update Firestore
      // await updateDoc(doc(db, 'users', user.uid), editedProfile);
      
      setProfile(prev => prev ? { ...prev, ...editedProfile } : null);
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  const fitnessLevels = ['Beginner', 'Intermediate', 'Advanced'];
  const goalOptions = [
    'Weight Loss',
    'Build Muscle',
    'Increase Strength',
    'Improve Endurance',
    'Better Flexibility',
    'Overall Health'
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <User className="animate-spin text-emerald-500" size={40} />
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
              <h1 className="text-3xl font-bold">My Profile</h1>
              <p className="text-slate-400 mt-1">Manage your personal information</p>
            </div>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-colors"
              >
                <Edit2 size={20} />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedProfile(profile || {});
                  }}
                  className="border border-slate-700 px-6 py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
                >
                  <X size={20} />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-colors"
                >
                  <Save size={20} />
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-6">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Profile Card */}
            <div className="lg:col-span-1">
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-center">
                {/* Profile Picture */}
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center overflow-hidden">
                    {profile?.photoURL ? (
                      <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User size={48} className="text-slate-900" />
                    )}
                  </div>
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors">
                      <Camera size={16} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={uploading}
                      />
                    </label>
                  )}
                </div>

                <h2 className="text-2xl font-bold mb-1">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.displayName || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, displayName: e.target.value })}
                      className="bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg text-center w-full"
                    />
                  ) : (
                    profile?.displayName
                  )}
                </h2>
                <p className="text-slate-400 mb-4">{profile?.email}</p>

                <div className="flex justify-center gap-2 mb-6">
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-sm">
                    {profile?.fitnessLevel}
                  </span>
                  <span className="px-3 py-1 bg-slate-700 rounded-full text-sm">
                    Member since {new Date(profile?.joinDate || '').toLocaleDateString()}
                  </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-700">
                  <div>
                    <div className="text-2xl font-bold text-emerald-500">{profile?.totalWorkouts}</div>
                    <div className="text-xs text-slate-400">Workouts</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-emerald-500">{profile?.totalMinutes}</div>
                    <div className="text-xs text-slate-400">Minutes</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-emerald-500">{profile?.achievements}</div>
                    <div className="text-xs text-slate-400">Achievements</div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mt-6">
                <h3 className="font-bold mb-4">Body Metrics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Ruler size={16} /> Height
                    </span>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedProfile.height || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, height: parseInt(e.target.value) })}
                        className="bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg w-20 text-right"
                      />
                    ) : (
                      <span className="font-bold">{profile?.height} cm</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Weight size={16} /> Weight
                    </span>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedProfile.weight || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, weight: parseInt(e.target.value) })}
                        className="bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg w-20 text-right"
                      />
                    ) : (
                      <span className="font-bold">{profile?.weight} kg</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Calendar size={16} /> Age
                    </span>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedProfile.age || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, age: parseInt(e.target.value) })}
                        className="bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg w-20 text-right"
                      />
                    ) : (
                      <span className="font-bold">{profile?.age} years</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Tabs Content */}
            <div className="lg:col-span-2">
              {/* Tabs */}
              <div className="flex gap-2 mb-6 border-b border-slate-700">
                {['overview', 'goals', 'achievements'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 font-medium capitalize transition-colors relative ${
                      activeTab === tab
                        ? 'text-emerald-500'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold mb-4">Activity Overview</h3>
                    
                    {/* Activity Chart Placeholder */}
                    <div className="h-48 bg-slate-700/30 rounded-xl flex items-center justify-center">
                      <Activity size={32} className="text-slate-600" />
                      <span className="text-slate-500 ml-2">Activity chart coming soon</span>
                    </div>

                    {/* Recent Achievements */}
                    <div>
                      <h4 className="font-bold mb-3">Recent Achievements</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-700/30 rounded-xl p-4 flex items-center gap-3">
                          <Trophy className="text-yellow-500" size={24} />
                          <div>
                            <p className="font-medium">7 Day Streak</p>
                            <p className="text-xs text-slate-400">Earned Feb 13</p>
                          </div>
                        </div>
                        <div className="bg-slate-700/30 rounded-xl p-4 flex items-center gap-3">
                          <Flame className="text-orange-500" size={24} />
                          <div>
                            <p className="font-medium">5000 Calories</p>
                            <p className="text-xs text-slate-400">Earned Feb 10</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'goals' && (
                  <div>
                    <h3 className="text-xl font-bold mb-4">Fitness Goals</h3>
                    
                    {isEditing ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Fitness Level</label>
                          <select
                            value={editedProfile.fitnessLevel}
                            onChange={(e) => setEditedProfile({ 
                              ...editedProfile, 
                              fitnessLevel: e.target.value as any 
                            })}
                            className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                          >
                            {fitnessLevels.map(level => (
                              <option key={level} value={level}>{level}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Goals (select multiple)</label>
                          <div className="grid grid-cols-2 gap-2">
                            {goalOptions.map(goal => (
                              <label key={goal} className="flex items-center gap-2 p-2 bg-slate-700/30 rounded-lg">
                                <input
                                  type="checkbox"
                                  checked={editedProfile.goals?.includes(goal)}
                                  onChange={(e) => {
                                    const newGoals = e.target.checked
                                      ? [...(editedProfile.goals || []), goal]
                                      : (editedProfile.goals || []).filter(g => g !== goal);
                                    setEditedProfile({ ...editedProfile, goals: newGoals });
                                  }}
                                  className="rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                                />
                                <span className="text-sm">{goal}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="bg-slate-700/30 rounded-xl p-4">
                          <p className="text-sm text-slate-400 mb-1">Current Level</p>
                          <p className="text-xl font-bold text-emerald-500">{profile?.fitnessLevel}</p>
                        </div>

                        <div>
                          <h4 className="font-bold mb-3">Your Goals</h4>
                          <div className="flex flex-wrap gap-2">
                            {profile?.goals.map(goal => (
                              <span key={goal} className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-sm">
                                {goal}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Goal Progress */}
                        <div className="space-y-4">
                          <h4 className="font-bold">Progress</h4>
                          <ProgressBar label="Build Muscle" current={65} total={100} color="emerald" />
                          <ProgressBar label="Strength Gain" current={45} total={100} color="blue" />
                          <ProgressBar label="Endurance" current={80} total={100} color="purple" />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'achievements' && (
                  <div>
                    <h3 className="text-xl font-bold mb-4">Achievements</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <AchievementCard
                        icon={Trophy}
                        title="First Workout"
                        description="Completed your first workout"
                        date="Jan 15, 2024"
                        earned
                      />
                      <AchievementCard
                        icon={Flame}
                        title="Week Streak"
                        description="7 days in a row"
                        date="Jan 22, 2024"
                        earned
                      />
                      <AchievementCard
                        icon={Dumbbell}
                        title="10 Workouts"
                        description="Completed 10 workouts"
                        date="Feb 1, 2024"
                        earned
                      />
                      <AchievementCard
                        icon={TrendingUp}
                        title="New PR"
                        description="Set a personal record"
                        date="Feb 5, 2024"
                        earned
                      />
                      <AchievementCard
                        icon={Award}
                        title="50 Workouts"
                        description="50 workouts milestone"
                        earned={false}
                      />
                      <AchievementCard
                        icon={Target}
                        title="Perfect Month"
                        description="Workout every day for a month"
                        earned={false}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Components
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
          <span className="font-medium">{current}%</span>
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

const AchievementCard: React.FC<{ 
  icon: any; 
  title: string; 
  description: string; 
  date?: string; 
  earned: boolean 
}> = ({ icon: Icon, title, description, date, earned }) => (
  <div className={`bg-slate-700/30 rounded-xl p-4 ${!earned && 'opacity-50'}`}>
    <div className="flex items-start gap-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
        earned ? 'bg-emerald-500/20 text-emerald-500' : 'bg-slate-600 text-slate-500'
      }`}>
        <Icon size={20} />
      </div>
      <div className="flex-1">
        <p className="font-bold">{title}</p>
        <p className="text-xs text-slate-400">{description}</p>
        {date && <p className="text-xs text-emerald-500 mt-1">{date}</p>}
      </div>
    </div>
  </div>
);

export default Profile;