
import React, { useState, useEffect } from 'react';
import { Save, Battery, Brain, Moon, Scale, Loader2, History, Trash2, Calendar, Edit2 } from 'lucide-react';
import { collection, addDoc, query, where, getDocs, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { WellbeingEntry } from '../types';

interface WellbeingLogProps {
  user: any;
}

const WellbeingLog: React.FC<WellbeingLogProps> = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [history, setHistory] = useState<WellbeingEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [log, setLog] = useState({
    sleep: 7.5,
    energy: 4,
    stress: 2,
    motivation: 4,
    weight: 75.0
  });

  useEffect(() => {
    fetchHistory();
  }, [user.uid]);

  const fetchHistory = async () => {
    setFetching(true);
    try {
      const q = query(
        collection(db, 'wellbeing'),
        where('userId', '==', user.uid),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as WellbeingEntry));
      setHistory(data);
    } catch (err) {
      console.error("Error fetching history", err);
    } finally {
      setFetching(false);
    }
  };

  const startEdit = (entry: WellbeingEntry) => {
    setLog({
      sleep: entry.sleep,
      energy: entry.energy,
      stress: entry.stress,
      motivation: entry.motivation,
      weight: entry.weight || 75.0
    });
    setEditingId(entry.id);
    setShowHistory(false);
  };

  const saveWellbeing = async () => {
    setLoading(true);
    try {
      const entryData = {
        userId: user.uid,
        date: editingId ? (history.find(h => h.id === editingId)?.date || Date.now()) : Date.now(),
        ...log
      };

      if (editingId) {
        await updateDoc(doc(db, 'wellbeing', editingId), entryData);
        setHistory(history.map(h => h.id === editingId ? { id: editingId, ...entryData } as WellbeingEntry : h));
      } else {
        const docRef = await addDoc(collection(db, 'wellbeing'), entryData);
        setHistory([{ id: docRef.id, ...entryData } as WellbeingEntry, ...history]);
      }
      
      alert(editingId ? "Entry updated!" : "Wellbeing logged!");
      setEditingId(null);
      setShowHistory(true);
    } catch (err) {
      console.error("Error saving wellbeing", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!confirm("Remove this entry?")) return;
    try {
      await deleteDoc(doc(db, 'wellbeing', id));
      setHistory(history.filter(h => h.id !== id));
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  const MetricSlider = ({ icon: Icon, label, value, max, onChange, color }: any) => (
    <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${color} bg-opacity-20`}>
            <Icon size={20} className={color.replace('bg-', 'text-')} />
          </div>
          <span className="font-semibold">{label}</span>
        </div>
        <span className="text-xl font-bold">{value}</span>
      </div>
      <input 
        type="range" 
        min="1" 
        max={max} 
        step="0.1"
        value={value} 
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
      />
    </div>
  );

  if (showHistory) {
    return (
      <div className="p-4 space-y-4 animate-in fade-in duration-300">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-bold">History</h2>
          <button 
            onClick={() => { setShowHistory(false); setEditingId(null); }}
            className="text-emerald-500 font-bold text-sm"
          >
            + LOG NEW
          </button>
        </div>

        {fetching ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-500" /></div>
        ) : history.length === 0 ? (
          <p className="text-center text-slate-500 py-10">No records yet.</p>
        ) : (
          <div className="space-y-3">
            {history.map(entry => (
              <div key={entry.id} className="bg-slate-800 border border-slate-700 p-4 rounded-xl flex justify-between items-center">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar size={12} />
                    {new Date(entry.date).toLocaleDateString()}
                  </div>
                  <div className="flex gap-3 text-sm">
                    <span className="text-purple-400">S: {entry.sleep}h</span>
                    <span className="text-yellow-400">E: {entry.energy}/5</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(entry)} className="text-slate-400 hover:text-emerald-500 p-2">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteEntry(entry.id)} className="text-slate-600 hover:text-red-400 p-2">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-bottom duration-300">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{editingId ? 'Edit Entry' : 'Wellbeing'}</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowHistory(true)}
            className="p-2 text-slate-400 hover:text-white transition-colors"
          >
            <History size={20} />
          </button>
          <button 
            onClick={saveWellbeing} 
            disabled={loading}
            className="bg-emerald-500 text-slate-900 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} {editingId ? 'UPDATE' : 'LOG'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500 bg-opacity-20">
              <Scale size={20} className="text-blue-500" />
            </div>
            <span className="font-semibold">Weight</span>
          </div>
          <div className="flex items-center gap-2">
            <input 
              type="number" 
              value={log.weight}
              onChange={e => setLog({...log, weight: parseFloat(e.target.value)})}
              className="bg-slate-900 border border-slate-700 w-20 p-2 rounded text-center font-bold text-emerald-400"
            />
            <span className="text-slate-500 text-xs font-bold">KG</span>
          </div>
        </div>

        <MetricSlider icon={Moon} label="Sleep Hours" value={log.sleep} max={12} color="bg-purple-500" onChange={(v: number) => setLog({...log, sleep: v})} />
        <MetricSlider icon={Battery} label="Energy Level" value={log.energy} max={5} color="bg-yellow-500" onChange={(v: number) => setLog({...log, energy: v})} />
        <MetricSlider icon={Brain} label="Motivation" value={log.motivation} max={5} color="bg-pink-500" onChange={(v: number) => setLog({...log, motivation: v})} />
      </div>
    </div>
  );
};

export default WellbeingLog;
