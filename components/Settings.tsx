import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon,
  Bell,
  Moon,
  Sun,
  Globe,
  Shield,
  CreditCard,
  HelpCircle,
  LogOut,
  ChevronRight,
  User,
  Mail,
  Lock,
  Smartphone,
  Cloud,
  Database,
  Trash2,
  Download
} from 'lucide-react';
import { auth, db } from '../firebase';
import { updateProfile, updateEmail, updatePassword, signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

interface SettingsSection {
  id: string;
  title: string;
  icon: any;
  settings: Setting[];
}

interface Setting {
  id: string;
  label: string;
  description?: string;
  type: 'toggle' | 'select' | 'button' | 'link';
  value?: any;
  options?: string[];
  action?: () => void;
}

const Settings: React.FC = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState({
    workout: true,
    nutrition: true,
    social: false,
    reminders: true
  });
  const [units, setUnits] = useState('metric');
  const [language, setLanguage] = useState('en');
  const [privacy, setPrivacy] = useState('public');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleDeleteAccount = () => {
    // Implement account deletion
    console.log('Delete account');
    setShowDeleteConfirm(false);
  };

  const settingsSections: SettingsSection[] = [
    {
      id: 'account',
      title: 'Account',
      icon: User,
      settings: [
        {
          id: 'profile',
          label: 'Profile Information',
          description: 'Update your personal details',
          type: 'link',
          action: () => navigate('/profile')
        },
        {
          id: 'email',
          label: 'Email Address',
          description: auth.currentUser?.email || 'Not set',
          type: 'link',
          action: () => console.log('Change email')
        },
        {
          id: 'password',
          label: 'Password',
          description: 'Change your password',
          type: 'link',
          action: () => console.log('Change password')
        }
      ]
    },
    {
      id: 'preferences',
      title: 'Preferences',
      icon: Moon,
      settings: [
        {
          id: 'darkMode',
          label: 'Dark Mode',
          type: 'toggle',
          value: darkMode,
          action: () => {
            setDarkMode(!darkMode);
            document.documentElement.classList.toggle('dark');
          }
        },
        {
          id: 'units',
          label: 'Units',
          description: 'Metric (kg, cm) or Imperial (lbs, in)',
          type: 'select',
          value: units,
          options: ['metric', 'imperial'],
          action: (value: string) => setUnits(value)
        },
        {
          id: 'language',
          label: 'Language',
          type: 'select',
          value: language,
          options: ['English', 'Spanish', 'French', 'German'],
          action: (value: string) => setLanguage(value)
        }
      ]
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: Bell,
      settings: [
        {
          id: 'workoutReminders',
          label: 'Workout Reminders',
          description: 'Get reminded about scheduled workouts',
          type: 'toggle',
          value: notifications.workout,
          action: () => setNotifications({ ...notifications, workout: !notifications.workout })
        },
        {
          id: 'nutritionReminders',
          label: 'Nutrition Reminders',
          description: 'Meal and water intake reminders',
          type: 'toggle',
          value: notifications.nutrition,
          action: () => setNotifications({ ...notifications, nutrition: !notifications.nutrition })
        },
        {
          id: 'socialNotifications',
          label: 'Social Notifications',
          description: 'Likes, comments, and friend requests',
          type: 'toggle',
          value: notifications.social,
          action: () => setNotifications({ ...notifications, social: !notifications.social })
        },
        {
          id: 'dailyReminders',
          label: 'Daily Reminders',
          description: 'Daily motivation and tips',
          type: 'toggle',
          value: notifications.reminders,
          action: () => setNotifications({ ...notifications, reminders: !notifications.reminders })
        }
      ]
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      icon: Shield,
      settings: [
        {
          id: 'profileVisibility',
          label: 'Profile Visibility',
          type: 'select',
          value: privacy,
          options: ['public', 'friends', 'private'],
          action: (value: string) => setPrivacy(value)
        },
        {
          id: 'twoFactor',
          label: 'Two-Factor Authentication',
          description: 'Enhance your account security',
          type: 'link',
          action: () => console.log('2FA setup')
        },
        {
          id: 'dataExport',
          label: 'Export Data',
          description: 'Download your fitness data',
          type: 'button',
          action: () => console.log('Export data')
        }
      ]
    },
    {
      id: 'subscription',
      title: 'Subscription',
      icon: CreditCard,
      settings: [
        {
          id: 'plan',
          label: 'Current Plan',
          description: 'Free Plan - Upgrade for more features',
          type: 'link',
          action: () => console.log('View plans')
        },
        {
          id: 'billing',
          label: 'Billing History',
          type: 'link',
          action: () => console.log('Billing history')
        }
      ]
    },
    {
      id: 'support',
      title: 'Support',
      icon: HelpCircle,
      settings: [
        {
          id: 'help',
          label: 'Help Center',
          type: 'link',
          action: () => console.log('Help center')
        },
        {
          id: 'contact',
          label: 'Contact Us',
          type: 'link',
          action: () => console.log('Contact')
        },
        {
          id: 'terms',
          label: 'Terms of Service',
          type: 'link',
          action: () => console.log('Terms')
        },
        {
          id: 'privacyPolicy',
          label: 'Privacy Policy',
          type: 'link',
          action: () => console.log('Privacy policy')
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="lg:ml-20">
        {/* Header */}
        <div className="bg-slate-800/50 border-b border-slate-700 p-6">
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-slate-400 mt-1">Manage your account preferences</p>
        </div>

        {/* Settings Content */}
        <div className="p-6 max-w-4xl">
          <div className="space-y-6">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
                  {/* Section Header */}
                  <div className="p-6 border-b border-slate-700 bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <Icon size={20} className="text-emerald-500" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{section.title}</h2>
                      </div>
                    </div>
                  </div>

                  {/* Settings List */}
                  <div className="p-2">
                    {section.settings.map((setting) => (
                      <div key={setting.id} className="p-4 hover:bg-slate-700/30 rounded-xl transition-colors">
                        {setting.type === 'toggle' && (
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{setting.label}</p>
                              {setting.description && (
                                <p className="text-sm text-slate-400">{setting.description}</p>
                              )}
                            </div>
                            <button
                              onClick={setting.action}
                              className={`w-12 h-6 rounded-full transition-colors relative ${
                                setting.value ? 'bg-emerald-500' : 'bg-slate-600'
                              }`}
                            >
                              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                                setting.value ? 'right-1' : 'left-1'
                              }`} />
                            </button>
                          </div>
                        )}

                        {setting.type === 'select' && (
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{setting.label}</p>
                              {setting.description && (
                                <p className="text-sm text-slate-400">{setting.description}</p>
                              )}
                            </div>
                            <select
                              value={setting.value}
                              onChange={(e) => setting.action?.(e.target.value)}
                              className="bg-slate-700 border border-slate-600 px-4 py-2 rounded-lg text-sm"
                            >
                              {setting.options?.map(option => (
                                <option key={option} value={option}>
                                  {option.charAt(0).toUpperCase() + option.slice(1)}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {setting.type === 'link' && (
                          <button
                            onClick={setting.action}
                            className="w-full flex items-center justify-between"
                          >
                            <div className="text-left">
                              <p className="font-medium">{setting.label}</p>
                              {setting.description && (
                                <p className="text-sm text-slate-400">{setting.description}</p>
                              )}
                            </div>
                            <ChevronRight size={18} className="text-slate-400" />
                          </button>
                        )}

                        {setting.type === 'button' && (
                          <button
                            onClick={setting.action}
                            className="w-full flex items-center justify-between"
                          >
                            <div className="text-left">
                              <p className="font-medium">{setting.label}</p>
                              {setting.description && (
                                <p className="text-sm text-slate-400">{setting.description}</p>
                              )}
                            </div>
                            <button className="bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-500/20 transition-colors">
                              {setting.label === 'Export Data' ? <Download size={16} /> : 'Manage'}
                            </button>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Danger Zone */}
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-red-500/30">
                <h2 className="text-xl font-bold text-red-500">Danger Zone</h2>
              </div>
              <div className="p-4">
                <div className="p-4 hover:bg-red-500/5 rounded-xl transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-red-400">Delete Account</p>
                      <p className="text-sm text-slate-400">
                        Permanently delete your account and all data
                      </p>
                    </div>
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="bg-red-500/10 text-red-500 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors flex items-center gap-2"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="p-4 hover:bg-slate-700/30 rounded-xl transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Logout</p>
                      <p className="text-sm text-slate-400">Sign out of your account</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-600 transition-colors flex items-center gap-2"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* App Info */}
            <div className="text-center py-6">
              <p className="text-sm text-slate-500">FitChosen v1.0.0</p>
              <p className="text-xs text-slate-600 mt-1">© 2024 FitChosen. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-slate-700">
              <h3 className="text-xl font-bold text-red-500">Delete Account</h3>
            </div>
            <div className="p-6">
              <p className="text-slate-300 mb-4">
                Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.
              </p>
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-4">
                <p className="text-sm text-red-400">
                  This includes:
                </p>
                <ul className="text-sm text-slate-400 list-disc list-inside mt-2">
                  <li>All workout history</li>
                  <li>Progress tracking data</li>
                  <li>Nutrition logs</li>
                  <li>Social connections</li>
                  <li>Achievements and badges</li>
                </ul>
              </div>
            </div>
            <div className="p-6 border-t border-slate-700 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-6 py-3 border border-slate-700 rounded-xl font-medium hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="bg-red-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-600 transition-colors"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;