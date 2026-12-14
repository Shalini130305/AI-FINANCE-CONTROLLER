import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';

const Login = ({ onSwitchToRegister }) => {
  const { login, seedSampleData } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to sign in. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const demoEmail = 'demo@aifinance.com';
      const demoPass = 'password123';
      try {
        await login(demoEmail, demoPass);
      } catch {
        const { authService } = await import('../services/api');
        await authService.register({
          email: demoEmail,
          password: demoPass,
          full_name: 'Demo User',
          company_name: 'Demo Company',
          currency: 'USD'
        });
        await login(demoEmail, demoPass);
      }
      await seedSampleData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Demo account could not be opened. Please use your own account or try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">AI Finance Controller</h1>
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Intelligent Financial Platform</span>
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-white tracking-tight mb-2">Welcome Back</h2>
        <p className="text-sm text-slate-400 mb-6">Sign in to your account to manage your finances and view your dashboard.</p>

        {error && (
          <div role="alert" className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input id="login-email" type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input id="login-password" type="password" autoComplete="current-password" required placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-indigo-400 transition flex items-center justify-center gap-2 mt-2 disabled:opacity-50">
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-sm text-slate-400">New to AI Finance Controller?</p>
          <button type="button" onClick={onSwitchToRegister} className="mt-2 text-indigo-400 font-bold text-sm hover:text-indigo-300 hover:underline">
            Create your account
          </button>
        </div>

        <div className="border-t border-slate-800 mt-7 pt-5">
          <p className="text-center text-xs text-slate-500 mb-3">Just want to explore first?</p>
          <button type="button" onClick={handleDemoLogin} disabled={loading} className="w-full py-3 rounded-xl font-semibold text-xs bg-slate-800/70 text-slate-300 border border-slate-700 hover:bg-slate-800 transition flex items-center justify-center gap-2 disabled:opacity-50">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>{loading ? 'Please wait...' : 'Try the demo dashboard'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
