import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Weight, 
  Ruler, 
  Calendar,
  Plus,
  Trash2,
  Edit,
  Activity,
  Target
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ProgressEntry {
  id: string;
  date: string;
  weight: number;
  bodyFat?: number;
  chest?: number;
  waist?: number;
  arms?: number;
  thighs?: number;
  notes?: string;
}

const ProgressTracker: React.FC = () => {
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('weight');
  const [timeRange, setTimeRange] = useState('30');
  const [newEntry, setNewEntry] = useState<Partial<ProgressEntry>>({
    date: new Date().toISOString().split('T')[0],
    weight: 0,
    bodyFat: 0,
    chest: 0,
    waist: 0,
    arms: 0,
    thighs: 0,
    notes: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgressEntries();
  }, []);

  const fetchProgressEntries = async () => {
    try {
      setLoading(true);
      const user = auth.currentUser;
      if (!user) return;

      // Mock data for now
      const mockEntries: ProgressEntry[] = [
        { id: '1', date: '2024-01-15', weight: 78.5, bodyFat: 18, chest: 102, waist: 85, arms: 36, thighs: 58 },
        { id: '2', date: '2024-01-22', weight: 77.8, bodyFat: 17.5, chest: 102, waist: 84, arms: 36.5, thighs: 58 },
        { id: '3', date: '2024-01-29', weight: 77.2, bodyFat: 17, chest: 103, waist: 83, arms: 37, thighs: 57 },
        { id: '4', date: '2024-02-05', weight: 76.5, bodyFat: 16.5, chest: 103, waist: 82, arms: 37, thighs: 57 },
        { id: '5', date: '2024-02-12', weight: 75.9, bodyFat: 16, chest: 104, waist: 81, arms: 38, thighs: 56 },
        { id: '6', date: '2024-02-19', weight: 75.2, bodyFat: 15.5, chest: 104, waist: 80, arms: 38, thighs: 56 },
      ];

      setEntries(mockEntries);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEntry = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // In real app: await addDoc(collection(db, 'progress'), { ...newEntry, userId: user.uid });
      
      const entry: ProgressEntry = {
        id: Date.now().toString(),
        date: newEntry.date || new Date().toISOString().split('T')[0],
        weight: newEntry.weight || 0,
        bodyFat: newEntry.bodyFat,
        chest: newEntry.chest,
        waist: newEntry.waist,
        arms: newEntry.arms,
        thighs: newEntry.thighs,
        notes: newEntry.notes
      };

      setEntries([...entries, entry].sort((a, b) => a.date.localeCompare(b.date)));
      setShowAddModal(false);
      setNewEntry({
        date: new Date().toISOString().split('T')[0],
        weight: 0,
        bodyFat: 0,
        chest: 0,
        waist: 0,
        arms: 0,
        thighs: 0,
        notes: ''
      });
    } catch (error) {
      console.error('Error adding entry:', error);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (window.confirm('Delete this entry?')) {
      try {
        // In real app: await deleteDoc(doc(db, 'progress', id));
        setEntries(entries.filter(e => e.id !== id));
      } catch (error) {
        console.error('Error deleting entry:', error);
      }
    }
  };

  const getChartData = () => {
    const sortedEntries = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    
    // Filter by time range
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(timeRange));
    const filteredEntries = sortedEntries.filter(e => new Date(e.date) >= cutoffDate);

    return {
      labels: filteredEntries.map(e => new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: selectedMetric === 'weight' ? 'Weight (kg)' :
                 selectedMetric === 'bodyFat' ? 'Body Fat %' :
                 selectedMetric === 'chest' ? 'Chest (cm)' :
                 selectedMetric === 'waist' ? 'Waist (cm)' :
                 selectedMetric === 'arms' ? 'Arms (cm)' : 'Thighs (cm)',
          data: filteredEntries.map(e => {
            switch(selectedMetric) {
              case 'weight': return e.weight;
              case 'bodyFat': return e.bodyFat;
              case 'chest': return e.chest;
              case 'waist': return e.waist;
              case 'arms': return e.arms;
              case 'thighs': return e.thighs;
              default: return e.weight;
            }
          }),
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#fff',
        bodyColor: '#94a3b8',
        borderColor: '#334155',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        grid: {
          color: '#334155'
        },
        ticks: {
          color: '#94a3b8'
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#94a3b8'
        }
      }
    }
  };

  const getLatestValue = () => {
    if (entries.length === 0) return '0';
    const latest = entries[entries.length - 1];
    switch(selectedMetric) {
      case 'weight': return latest.weight.toFixed(1);
      case 'bodyFat': return latest.bodyFat?.toFixed(1) || '0';
      case 'chest': return latest.chest?.toFixed(0) || '0';
      case 'waist': return latest.waist?.toFixed(0) || '0';
      case 'arms': return latest.arms?.toFixed(0) || '0';
      case 'thighs': return latest.thighs?.toFixed(0) || '0';
      default: return latest.weight.toFixed(1);
    }
  };

  const getChange = () => {
    if (entries.length < 2) return { value: 0, positive: true };
    const latest = entries[entries.length - 1];
    const previous = entries[entries.length - 2];
    
    let current, prev;
    switch(selectedMetric) {
      case 'weight':
        current = latest.weight;
        prev = previous.weight;
        break;
      case 'bodyFat':
        current = latest.bodyFat || 0;
        prev = previous.bodyFat || 0;
        break;
      case 'chest':
        current = latest.chest || 0;
        prev = previous.chest || 0;
        break;
      case 'waist':
        current = latest.waist || 0;
        prev = previous.waist || 0;
        break;
      case 'arms':
        current = latest.arms || 0;
        prev = previous.arms || 0;
        break;
      case 'thighs':
        current = latest.thighs || 0;
        prev = previous.thighs || 0;
        break;
      default:
        current = latest.weight;
        prev = previous.weight;
    }
    
    const change = current - prev;
    return {
      value: Math.abs(change).toFixed(1),
      positive: change > 0
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <TrendingUp className="animate-spin text-emerald-500" size={40} />
      </div>
    );
  }

  const change = getChange();

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="lg:ml-20">
        {/* Header */}
        <div className="bg-slate-800/50 border-b border-slate-700 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Progress Tracker</h1>
              <p className="text-slate-400 mt-1">Monitor your fitness journey</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-colors"
            >
              <Plus size={20} />
              Add Entry
            </button>
          </div>
        </div>

        {/* Progress Content */}
        <div className="p-6">
          {/* Metric Selector and Stats */}
          <div className="grid lg:grid-cols-4 gap-4 mb-8">
            <MetricCard
              icon={Weight}
              label="Weight"
              value={getLatestValue()}
              unit="kg"
              active={selectedMetric === 'weight'}
              onClick={() => setSelectedMetric('weight')}
              change={change}
            />
            <MetricCard
              icon={Activity}
              label="Body Fat"
              value={getLatestValue()}
              unit="%"
              active={selectedMetric === 'bodyFat'}
              onClick={() => setSelectedMetric('bodyFat')}
              change={change}
            />
            <MetricCard
              icon={Ruler}
              label="Chest"
              value={getLatestValue()}
              unit="cm"
              active={selectedMetric === 'chest'}
              onClick={() => setSelectedMetric('chest')}
              change={change}
            />
            <MetricCard
              icon={Target}
              label="Waist"
              value={getLatestValue()}
              unit="cm"
              active={selectedMetric === 'waist'}
              onClick={() => setSelectedMetric('waist')}
              change={change}
            />
          </div>

          {/* Chart */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Progress Chart</h2>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-slate-700 border border-slate-600 px-4 py-2 rounded-lg text-sm"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
            </div>
            <div className="h-80">
              {entries.length > 1 ? (
                <Line data={getChartData()} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500">
                  Add more entries to see your progress chart
                </div>
              )}
            </div>
          </div>

          {/* History Table */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-6">History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 text-slate-400 font-medium">Date</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Weight</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Body Fat</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Chest</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Waist</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Arms</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Thighs</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={entry.id} className="border-b border-slate-700/50">
                      <td className="py-3">{new Date(entry.date).toLocaleDateString()}</td>
                      <td className="py-3">{entry.weight} kg</td>
                      <td className="py-3">{entry.bodyFat || '-'} %</td>
                      <td className="py-3">{entry.chest || '-'} cm</td>
                      <td className="py-3">{entry.waist || '-'} cm</td>
                      <td className="py-3">{entry.arms || '-'} cm</td>
                      <td className="py-3">{entry.thighs || '-'} cm</td>
                      <td className="py-3">
                        <button
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add Entry Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-slate-700">
              <h3 className="text-xl font-bold">Add Progress Entry</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Date</label>
                <input
                  type="date"
                  value={newEntry.date}
                  onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newEntry.weight}
                  onChange={(e) => setNewEntry({ ...newEntry, weight: parseFloat(e.target.value) })}
                  className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Body Fat % (optional)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newEntry.bodyFat}
                  onChange={(e) => setNewEntry({ ...newEntry, bodyFat: parseFloat(e.target.value) })}
                  className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Chest (cm)</label>
                  <input
                    type="number"
                    value={newEntry.chest}
                    onChange={(e) => setNewEntry({ ...newEntry, chest: parseFloat(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Waist (cm)</label>
                  <input
                    type="number"
                    value={newEntry.waist}
                    onChange={(e) => setNewEntry({ ...newEntry, waist: parseFloat(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Arms (cm)</label>
                  <input
                    type="number"
                    value={newEntry.arms}
                    onChange={(e) => setNewEntry({ ...newEntry, arms: parseFloat(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Thighs (cm)</label>
                  <input
                    type="number"
                    value={newEntry.thighs}
                    onChange={(e) => setNewEntry({ ...newEntry, thighs: parseFloat(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Notes (optional)</label>
                <textarea
                  value={newEntry.notes}
                  onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
                  rows={3}
                  className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  placeholder="How did you feel? Any observations?"
                />
              </div>
            </div>
            <div className="p-6 border-t border-slate-700 flex justify-end gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-6 py-3 border border-slate-700 rounded-xl font-medium hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEntry}
                className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-emerald-400 transition-colors"
              >
                Add Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Components
const MetricCard: React.FC<{ 
  icon: any; 
  label: string; 
  value: string; 
  unit: string;
  active: boolean;
  onClick: () => void;
  change: { value: string; positive: boolean };
}> = ({ icon: Icon, label, value, unit, active, onClick, change }) => (
  <button
    onClick={onClick}
    className={`bg-slate-800 border rounded-2xl p-4 text-left transition-all ${
      active ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-700 hover:border-slate-600'
    }`}
  >
    <div className="flex items-center gap-2 mb-3">
      <Icon size={18} className={active ? 'text-emerald-500' : 'text-slate-400'} />
      <span className="text-sm text-slate-400">{label}</span>
    </div>
    <p className="text-2xl font-bold">{value} <span className="text-sm text-slate-400">{unit}</span></p>
    <p className={`text-xs mt-1 ${change.positive ? 'text-emerald-500' : 'text-red-500'}`}>
      {change.positive ? '↑' : '↓'} {change.value} {unit}
    </p>
  </button>
);

export default ProgressTracker;