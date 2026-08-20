import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Settings as SettingsIcon, 
  DollarSign, 
  ShieldCheck, 
  Database, 
  Sliders, 
  CheckCircle2,
  RefreshCw,
  Lock
} from 'lucide-react';

const Settings = () => {
  const { user, seedSampleData } = useAuth();
  const [currency, setCurrency] = useState(user?.currency || 'USD');
  const [sensitivity, setSensitivity] = useState('medium');
  const [budgetAlertPct, setBudgetAlertPct] = useState('80');
  const [isSeeding, setIsSeeding] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSavedMsg('Settings updated successfully!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleResetData = async () => {
    if (window.confirm("This will reset your database transactions to the standard 12-month sample dataset. Continue?")) {
      setIsSeeding(true);
      await seedSampleData();
      setIsSeeding(false);
      setSavedMsg('Database re-seeded with 12-month transaction dataset!');
      setTimeout(() => setSavedMsg(''), 3000);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-[1200px] mx-auto animate-fade-in">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-indigo-500" />
            <span>Application & AI Controller Settings</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure currency, AI detection sensitivity, and database state.</p>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{savedMsg}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Profile & Business Details */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Account Profile</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">User Full Name</label>
              <input
                type="text"
                disabled
                value={user?.full_name || 'Finance Manager'}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold text-xs opacity-75"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Company Name</label>
              <input
                type="text"
                disabled
                value={user?.company_name || 'Acme Tech Solutions'}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold text-xs opacity-75"
              />
            </div>
          </div>
        </div>

        {/* Currency & Financial Formatting */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Currency & Display</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Primary Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="USD">USD ($) - US Dollar</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="GBP">GBP (£) - British Pound</option>
                <option value="INR">INR (₹) - Indian Rupee</option>
                <option value="CAD">CAD ($) - Canadian Dollar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Budget Alert Threshold (%)</label>
              <select
                value={budgetAlertPct}
                onChange={(e) => setBudgetAlertPct(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="75">75% of Category Budget Limit</option>
                <option value="80">80% of Category Budget Limit (Default)</option>
                <option value="90">90% of Category Budget Limit</option>
              </select>
            </div>
          </div>
        </div>

        {/* AI & ML Model Configurations */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">AI Anomaly Sensitivity</h4>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">IsolationForest Contamination Threshold</label>
            <select
              value={sensitivity}
              onChange={(e) => setSensitivity(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="low">Strict (Flags top 5% extreme deviations)</option>
              <option value="medium">Balanced (Flags top 8% category & amount anomalies - Standard)</option>
              <option value="high">Sensitive (Flags top 12% minor anomalies)</option>
            </select>
          </div>
        </div>

        {/* Database Seed Tools */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Database Seeding & Reset</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reset database and re-import sample business dataset containing income and expense records.
          </p>

          <button
            type="button"
            onClick={handleResetData}
            disabled={isSeeding}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 text-indigo-500 ${isSeeding ? 'animate-spin' : ''}`} />
            <span>{isSeeding ? 'Re-seeding Data...' : 'Re-Seed 12-Month Sample Dataset'}</span>
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl font-bold text-xs bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
