
import React from 'react';
import { ChevronLeft, Terminal, Shield, Globe, Database, Key, Cloud } from 'lucide-react';

interface SetupGuideProps {
  onBack: () => void;
}

const SetupGuide: React.FC<SetupGuideProps> = ({ onBack }) => {
  const firestoreRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /workouts/{docId} {
      allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    match /wellbeing/{docId} {
      allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}`;

  return (
    <div className="p-6 pb-32 space-y-8 animate-in fade-in slide-in-from-right duration-300">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 mb-2">
        <ChevronLeft size={20} /> Back to Profile
      </button>

      <div>
        <h2 className="text-3xl font-black mb-2">Project Deployment</h2>
        <p className="text-slate-400">Everything you need to launch FitChosen to the web.</p>
      </div>

      <div className="space-y-6">
        {/* Security Rules */}
        <section className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="text-emerald-500" />
            <h3 className="font-bold">1. Security Rules (Firestore)</h3>
          </div>
          <p className="text-sm text-slate-300 mb-3">Go to Firestore in Rules and paste this to protect user data:</p>
          <pre className="bg-slate-900 p-3 rounded font-mono text-[10px] text-emerald-400 overflow-x-auto whitespace-pre">
            {firestoreRules}
          </pre>
        </section>

        {/* Terminal Guide */}
        <section className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <Terminal className="text-purple-500" />
            <h3 className="font-bold">2. Terminal Deployment</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-2">Step A: Install Tools</p>
              <code className="block bg-slate-900 p-2 rounded text-[11px] text-purple-400">npm install -g firebase-tools</code>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-2">Step B: Login & Init</p>
              <code className="block bg-slate-900 p-2 rounded text-[11px] text-purple-400 mb-1">firebase login</code>
              <code className="block bg-slate-900 p-2 rounded text-[11px] text-purple-400">firebase init hosting</code>
              <p className="text-[10px] text-slate-400 mt-1 italic">Choice: Use project 'fitchosen-11a8e', Dir: 'dist', SPA: 'Yes'</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-2">Step C: Deploy</p>
              <code className="block bg-slate-900 p-2 rounded text-[11px] text-purple-400 mb-1">npm run build</code>
              <code className="block bg-slate-900 p-2 rounded text-[11px] text-purple-400">firebase deploy</code>
            </div>
          </div>
        </section>

        {/* Cloud Config */}
        <section className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <Cloud className="text-blue-500" />
            <h3 className="font-bold">3. Database Indexing</h3>
          </div>
          <p className="text-sm text-slate-300">
            If your "Workouts" list doesn't appear, check the browser console. Firebase will provide a URL to "Create a Composite Index" for your queries. Click it once and you're set!
          </p>
        </section>
      </div>
    </div>
  );
};

export default SetupGuide;
