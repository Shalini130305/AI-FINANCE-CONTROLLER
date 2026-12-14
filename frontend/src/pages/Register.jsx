import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Lock, Mail, User, Building2, ArrowRight } from 'lucide-react';

const Register = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: '',
    currency: 'USD'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setFormData((current) => ({ ...current, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        ...formData,
        email: formData.email.trim().toLowerCase(),
        full_name: formData.full_name.trim(),
        company_name: formData.company_name.trim()
      });
    } catch (err) {
      const detail = err.response?.data?.detail;
      const message = Array.isArray(detail)
        ? detail.map((item) => item.msg || JSON.stringify(item)).join(' ')
        : typeof detail === 'string'
          ? detail
          : err.response
            ? `Request failed (HTTP ${err.response.status}). Please check the backend terminal for the exact database error.`
            : 'Cannot reach the backend. Make sure the API is running at http://localhost:8000.'; 
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div><h1 className="text-lg font-bold text-white tracking-tight">AI Finance Controller</h1></div>
        </div>

        <h2 className="text-2xl font-extrabold text-white tracking-tight mb-1">Create your account</h2>
        <p className="text-sm text-slate-400 mb-6">Enter your details to set up your own secure finance dashboard.</p>

        {error && <div role="alert" className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
            <div className="relative"><User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" /><input id="register-name" type="text" autoComplete="name" required maxLength={100} placeholder="Your full name" value={formData.full_name} onChange={handleChange('full_name')} className={inputClass} /></div>
          </div>

          <div>
            <label htmlFor="register-company" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Company Name <span className="normal-case font-normal text-slate-500">(optional)</span></label>
            <div className="relative"><Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" /><input id="register-company" type="text" autoComplete="organization" maxLength={120} placeholder="Your company or business" value={formData.company_name} onChange={handleChange('company_name')} className={inputClass} /></div>
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative"><Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" /><input id="register-email" type="email" autoComplete="email" required placeholder="you@example.com" value={formData.email} onChange={handleChange('email')} className={inputClass} /></div>
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative"><Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" /><input id="register-password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" value={formData.password} onChange={handleChange('password')} className={inputClass} /></div>
            <p className="text-xs text-slate-500 mt-1.5">Use at least 8 characters for your password.</p>
          </div>

          <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-indigo-400 transition flex items-center justify-center gap-2 mt-2 disabled:opacity-50">
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span><ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">Already have an account?{' '}<button type="button" onClick={onSwitchToLogin} className="text-indigo-400 font-bold hover:underline">Sign in</button></p>
      </div>
    </div>
  );
};

export default Register;
