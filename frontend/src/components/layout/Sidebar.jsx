import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  BrainCircuit, 
  FileSpreadsheet, 
  Bot, 
  Settings, 
  ShieldAlert,
  Sparkles,
  TrendingUp
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: Receipt },
  { id: 'budgets', label: 'Budgets', icon: PieChart },
  { id: 'insights', label: 'AI Insights', icon: BrainCircuit },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'assistant', label: 'AI Assistant', icon: Bot, isHighlight: true },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const Sidebar = ({ activeTab, setActiveTab, anomaliesCount = 0 }) => {
  const navItems = NAV_ITEMS.map((item) =>
    item.id === 'insights'
      ? { ...item, badge: anomaliesCount > 0 ? anomaliesCount : null }
      : item
  );

  return (
    <aside className="hidden lg:flex w-64 bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-slate-800 flex-col h-screen sticky top-0 transition-colors duration-200 z-30">
      {/* Brand Header */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight leading-none">
            AI Finance
          </h1>
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase">
            Controller
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 mb-2">
          Financial Management
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : item.isHighlight ? 'text-indigo-500' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span className="px-2 py-0.5 text-xs font-bold bg-rose-500 text-white rounded-full animate-pulse">
                  {item.badge}
                </span>
              )}

              {item.isHighlight && !item.badge && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 rounded-md border border-indigo-200 dark:border-indigo-800 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" /> AI
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* System Status Banner */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              AI Engine Active
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Continuous Monitoring
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
