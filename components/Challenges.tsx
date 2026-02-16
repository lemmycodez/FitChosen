import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Trophy, 
  Flame, 
  Users, 
  Calendar, 
  Clock,
  Target,
  Zap,
  ChevronRight,
  CheckCircle,
  Gift
} from 'lucide-react';

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'individual' | 'group';
  category: 'strength' | 'cardio' | 'consistency' | 'nutrition';
  goal: string;
  reward: string;
  participants: number;
  startDate: string;
  endDate: string;
  progress?: number;
  joined: boolean;
  completed: boolean;
}

const Challenges: React.FC = () => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeTab, setActiveTab] = useState('active');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      
      // Mock data
      const mockChallenges: Challenge[] = [
        {
          id: '1',
          title: '30-Day Push-Up Challenge',
          description: 'Complete 10,000 push-ups in 30 days. Track your daily progress and earn the title "Push-Up King"!',
          type: 'individual',
          category: 'strength',
          goal: '10,000 push-ups',
          reward: 'Push-Up Champion Badge',
          participants: 234,
          startDate: '2024-03-01',
          endDate: '2024-03-30',
          progress: 45,
          joined: true,
          completed: false
        },
        {
          id: '2',
          title: 'Summer Shred Challenge',
          description: 'Lose body fat and build muscle with this 8-week transformation challenge. Weekly check-ins and prizes!',
          type: 'group',
          category: 'nutrition',
          goal: '8-week transformation',
          reward: '$500 Gift Card',
          participants: 567,
          startDate: '2024-04-01',
          endDate: '2024-05-26',
          joined: false,
          completed: false
        },
        {
          id: '3',
          title: '5K Running Streak',
          description: 'Run 5 kilometers every day for 2 weeks. Build endurance and consistency!',
          type: 'individual',
          category: 'cardio',
          goal: '14 days of 5K runs',
          reward: 'Endurance Elite Badge',
          participants: 189,
          startDate: '2024-02-15',
          endDate: '2024-02-29',
          progress: 85,
          joined: true,
          completed: false
        },
        {
          id: '4',
          title: 'Plank Marathon',
          description: 'Accumulate 60 minutes of plank time in 7 days. Test your core strength!',
          type: 'individual',
          category: 'strength',
          goal: '60 minutes total plank',
          reward: 'Core Strength Badge',
          participants: 98,
          startDate: '2024-02-10',
          endDate: '2024-02-17',
          progress: 100,
          joined: true,
          completed: true
        },
        {
          id: '5',
          title: 'Community Water Challenge',
          description: 'Drink 8 cups of water daily for 3 weeks. Stay hydrated with friends!',
          type: 'group',
          category: 'nutrition',
          goal: '21 days of hydration',
          reward: 'Hydration Hero Badge',
          participants: 412,
          startDate: '2024-02-20',
          endDate: '2024-03-12',
          joined: false,
          completed: false
        }
      ];

      setChallenges(mockChallenges);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinChallenge = (challengeId: string) => {
    setChallenges(challenges.map(challenge =>
      challenge.id === challengeId
        ? { ...challenge, joined: true, participants: challenge.participants + 1 }
        : challenge
    ));
  };

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'strength': return <Dumbbell size={20} />;
      case 'cardio': return <Flame size={20} />;
      case 'consistency': return <Calendar size={20} />;
      case 'nutrition': return <Apple size={20} />;
      default: return <Target size={20} />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'strength': return 'bg-blue-500/20 text-blue-500';
      case 'cardio': return 'bg-orange-500/20 text-orange-500';
      case 'consistency': return 'bg-purple-500/20 text-purple-500';
      case 'nutrition': return 'bg-emerald-500/20 text-emerald-500';
      default: return 'bg-slate-500/20 text-slate-500';
    }
  };

  const filteredChallenges = challenges.filter(challenge => {
    if (activeTab === 'active') return !challenge.completed;
    if (activeTab === 'joined') return challenge.joined && !challenge.completed;
    if (activeTab === 'completed') return challenge.completed;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <Trophy className="animate-spin text-emerald-500" size={40} />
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
              <h1 className="text-3xl font-bold">Challenges</h1>
              <p className="text-slate-400 mt-1">Compete, achieve, and earn rewards</p>
            </div>
            <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setActiveTab('active')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'active' ? 'bg-emerald-500 text-slate-900' : 'text-slate-400'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setActiveTab('joined')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'joined' ? 'bg-emerald-500 text-slate-900' : 'text-slate-400'
                }`}
              >
                My Challenges
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'completed' ? 'bg-emerald-500 text-slate-900' : 'text-slate-400'
                }`}
              >
                Completed
              </button>
            </div>
          </div>
        </div>

        {/* Challenges Grid */}
        <div className="p-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {filteredChallenges.map((challenge) => (
              <div
                key={challenge.id}
                className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-all"
              >
                {/* Challenge Header */}
                <div className="p-6 pb-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl ${getCategoryColor(challenge.category)}`}>
                      {getCategoryIcon(challenge.category)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Users size={14} /> {challenge.participants}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        challenge.type === 'group' 
                          ? 'bg-purple-500/20 text-purple-500' 
                          : 'bg-blue-500/20 text-blue-500'
                      }`}>
                        {challenge.type === 'group' ? 'Group' : 'Individual'}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold mb-2">{challenge.title}</h3>
                  <p className="text-sm text-slate-400 mb-4">{challenge.description}</p>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-slate-700/30 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-1">Goal</p>
                      <p className="font-medium text-sm">{challenge.goal}</p>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-1">Reward</p>
                      <p className="font-medium text-sm text-emerald-500">{challenge.reward}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm mb-4">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Calendar size={14} />
                      <span>Starts {new Date(challenge.startDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock size={14} />
                      <span>{Math.ceil((new Date(challenge.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days left</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {challenge.joined && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Progress</span>
                        <span className="font-medium">{challenge.progress}%</span>
                      </div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            challenge.completed ? 'bg-emerald-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${challenge.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Challenge Footer */}
                <div className="border-t border-slate-700 p-4 bg-slate-800/50">
                  {challenge.completed ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-500">
                      <CheckCircle size={18} />
                      <span className="font-medium">Completed!</span>
                    </div>
                  ) : challenge.joined ? (
                    <button className="w-full bg-emerald-500/10 text-emerald-500 py-3 rounded-xl font-medium hover:bg-emerald-500/20 transition-colors">
                      View Progress
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoinChallenge(challenge.id)}
                      className="w-full bg-emerald-500 text-slate-900 py-3 rounded-xl font-bold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                    >
                      Join Challenge
                      <ChevronRight size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Featured Challenge */}
          <div className="mt-8 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Gift size={24} className="text-slate-900" />
                  <span className="text-sm font-medium text-slate-900/80">SPECIAL EVENT</span>
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">March Mania Challenge</h2>
                <p className="text-slate-900/80 mb-4 max-w-2xl">
                  Complete 20 workouts in March and win exclusive prizes! Top performers get featured on our leaderboard.
                </p>
                <div className="flex gap-6 mb-6">
                  <div>
                    <p className="text-2xl font-bold text-slate-900">20</p>
                    <p className="text-sm text-slate-900/80">Workouts</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">31</p>
                    <p className="text-sm text-slate-900/80">Days</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">$1K</p>
                    <p className="text-sm text-slate-900/80">Prize Pool</p>
                  </div>
                </div>
                <button className="bg-slate-900 text-emerald-500 px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                  Join Now
                </button>
              </div>
              <Trophy size={120} className="text-slate-900 opacity-20 hidden lg:block" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Missing imports
import { Dumbbell, Apple } from 'lucide-react';

export default Challenges;