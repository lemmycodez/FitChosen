import React, { useState, useEffect } from 'react';
import { Activity, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

const Auth: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Check if user is already logged in
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        navigate('/dashboard');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  // Force unlock on mount
  useEffect(() => {
    document.body.style.overflow = 'auto';
    document.body.style.pointerEvents = 'auto';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      // Success - navigate to dashboard
      navigate('/dashboard');
    } catch (err: any) {
      // Handle specific Firebase errors
      let errorMessage = "Authentication failed";
      if (err.code === 'auth/user-not-found') {
        errorMessage = "No account found with this email";
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = "Incorrect password";
      } else if (err.code === 'auth/email-already-in-use') {
        errorMessage = "Email already in use";
      } else if (err.code === 'auth/weak-password') {
        errorMessage = "Password should be at least 6 characters";
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = "Invalid email address";
      } else if (err.code === 'auth/network-request-failed') {
        errorMessage = "Network error. Check your connection";
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 p-8 rounded-2xl shadow-xl">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Activity size={40} className="text-slate-900" />
          </div>
          <h1 className="text-4xl font-bold mb-2">FitChosen</h1>
          <p className="text-gray-400">Elite Performance. Holistic Health.</p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/30 text-red-300 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="email"
              placeholder="Email"
              className="w-full bg-slate-700 pl-12 p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="password"
              placeholder="Password"
              className="w-full bg-slate-700 pl-12 p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 text-gray-900 font-bold p-4 rounded-lg flex items-center justify-center gap-2 hover:bg-emerald-400 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                {isSignUp ? 'JOIN THE CHOSEN' : 'ENTER THE GYM'} <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError('');
          }}
          className="w-full text-center mt-4 text-gray-400 hover:text-white transition-colors"
        >
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <span className="text-emerald-500 font-bold ml-1">
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </span>
        </button>
      </div>
    </div>
  );
};

export default Auth;