import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  Sun, 
  Moon, 
  Database, 
  Sparkles, 
  LogOut, 
  User, 
  Building2, 
  CheckCircle2, 
  RefreshCw 
} from 'lucide-react';
import { aiService } from '../../services/api';

const Header = ({ activeTab, onRefresh }) => {
  const { user, logout, seedSampleData } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [isSeeding, setIsSeeding] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const getPageInfo = (tab) => {
    switch (tab) {
      case 'dashboard':
        return { title: 'Executive Overview', subtitle: 'Real-time revenue, expense, cash flow, and KPI tracking.' };
      case 'transactions':
        return { title: 'Transaction Management', subtitle: 'Filter, search, categorize, and import financial transactions.' };
      case 'budgets':
        return { title: 'Budget Management', subtitle: 'Set spending limits, monitor remaining budgets, and prevent overruns.' };
      case 'insights':
        return { title: 'AI Insights & Forecasting', subtitle: 'ML-powered anomaly detection, cash flow forecasting, and savings.' };
      case 'reports':
        return { title: 'Financial Reports', subtitle: 'Exportable Profit & Loss, Revenue, Expense, and Cash Flow statements.' };
      case 'assistant':
        return { title: 'AI Finance Assistant', subtitle: 'Conversational assistant powered by your live financial data.' };
      case 'settings':
        return { title: 'System Settings', subtitle: 'Manage company preferences, currencies, and AI models.' };
      default:
        return { title: 'Dashboard', subtitle: 'Monitor your business finances.' };
    }
  };

  const pageInfo = getPageInfo(activeTab);

  const handleSeed = async () => {
    setIsSeeding(true);
    await seedSampleData();
    setIsSeeding(false);
    showToast('Loaded sample financial dataset!');
    if (onRefresh) onRefresh();
  };

  const handleTriggerAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await aiService.triggerAnalysis();
      showToast(res.message || 'AI Analysis complete!');
      if (onRefresh) onRefresh();
    } catch (err) {
      showToast('Error running AI analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  return (
    <header className="bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 sticky top-0 z-20 transition-colors duration-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        {/* Page Titles */}
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {pageInfo.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {pageInfo.subtitle}
          </p>
        </div>

        {/* Top Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Toast Notification */}
          {toastMsg && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold animate-fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* Seed Sample Data Button */}
          <button
            onClick={handleSeed}
            disabled={isSeeding}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200 dark:border-slate-700 disabled:opacity-50"
            title="Populate 12-month sample dataset"
          >
            <Database className={`w-3.5 h-3.5 text-indigo-500 ${isSeeding ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isSeeding ? 'Seeding Data...' : 'Seed Sample Data'}</span>
          </button>

          {/* Trigger AI Analysis Button */}
          <button
            onClick={handleTriggerAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-500/20 hover:from-indigo-500 hover:to-indigo-400 transition disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isAnalyzing ? 'Analyzing...' : 'Run AI Analysis'}</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition border border-slate-200 dark:border-slate-700"
            title="Toggle Light/Dark Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                {user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'FC'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {user?.full_name || 'Finance User'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  {user?.company_name || 'Acme Tech Solutions'}
                </p>
              </div>
            </button>

            {/* Profile Dropdown */}
            {showProfile && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-3 z-50">
                <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{user?.full_name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    Currency: {user?.currency || 'USD'} ($)
                  </span>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      logout();
                      setShowProfile(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
