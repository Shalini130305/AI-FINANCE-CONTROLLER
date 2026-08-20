import React, { useState, useEffect } from 'react';
import { dashboardService, transactionService } from '../services/api';
import KPICard from '../components/dashboard/KPICard';
import AnomalyAlertBanner from '../components/ai/AnomalyAlertBanner';
import TransactionModal from '../components/transactions/TransactionModal';
import ImportCSVModal from '../components/transactions/ImportCSVModal';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Activity, 
  Plus, 
  Upload, 
  Bot, 
  ShieldAlert, 
  PieChart as PieIcon,
  ArrowRight,
  Sparkles
} from 'lucide-react';

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

const Dashboard = ({ onNavigate }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getOverview();
      setData(res);
    } catch (err) {
      setError('Failed to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleAddTransaction = async (txData) => {
    try {
      await transactionService.create(txData);
      fetchDashboard();
    } catch (err) {
      alert("Error adding transaction.");
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading AI Financial Analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-rose-500 font-bold">{error || 'Data unavailable'}</p>
        <button onClick={fetchDashboard} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs">Retry</button>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-fade-in max-w-[1600px] mx-auto">
      {/* Top Anomaly Alert Banner if anomalies detected */}
      {data.anomalies_count > 0 && (
        <AnomalyAlertBanner 
          count={data.anomalies_count} 
          onViewInsights={() => onNavigate('insights')} 
        />
      )}

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Revenue"
          amount={data.total_revenue}
          changePercentage={data.revenue_kpi?.change_percentage}
          trend={data.revenue_kpi?.trend}
          icon={DollarSign}
          color="emerald"
        />

        <KPICard
          title="Total Expenses"
          amount={data.total_expenses}
          changePercentage={data.expense_kpi?.change_percentage}
          trend={data.expense_kpi?.trend}
          icon={TrendingDown}
          color="rose"
        />

        <KPICard
          title="Net Profit"
          amount={data.net_profit}
          changePercentage={data.profit_kpi?.change_percentage}
          trend={data.profit_kpi?.trend}
          icon={TrendingUp}
          color={data.net_profit >= 0 ? 'emerald' : 'rose'}
        />

        <KPICard
          title="Operating Cash Flow"
          amount={data.cash_flow}
          changePercentage={7.2}
          trend="up"
          icon={Wallet}
          color="indigo"
        />
      </div>

      {/* Financial Health Score & Quick Actions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Financial Health Score
            </span>
            <div className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> AI Evaluated
            </div>
          </div>

          <div className="my-4 flex items-center gap-6">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="48" cy="48" r="38" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" fill="transparent" />
                <circle 
                  cx="48" 
                  cy="48" 
                  r="38" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  className={data.health_score >= 80 ? "text-emerald-500" : data.health_score >= 60 ? "text-indigo-500" : "text-amber-500"} 
                  fill="transparent" 
                  strokeDasharray={2 * Math.PI * 38}
                  strokeDashoffset={(2 * Math.PI * 38) * (1 - (data.health_score / 100))}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-2xl font-black text-slate-900 dark:text-white">
                {data.health_score}
              </span>
            </div>

            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {data.health_score >= 80 ? 'Excellent Status' : data.health_score >= 60 ? 'Good Stability' : 'Needs Optimization'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Budget utilization is at <span className="font-bold text-slate-900 dark:text-white">{(data.budget_utilization * 100).toFixed(0)}%</span>.
              </p>
              <button
                onClick={() => onNavigate('insights')}
                className="mt-3 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <span>View Full AI Breakdown</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Quick Financial Actions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Add income/expenses, import external bank CSV files, or trigger AI assistant queries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="p-4 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25 flex flex-col items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add Transaction</span>
            </button>

            <button
              onClick={() => setIsImportModalOpen(true)}
              className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5 text-indigo-500" />
              <span>Import CSV File</span>
            </button>

            <button
              onClick={() => onNavigate('assistant')}
              className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-2"
            >
              <Bot className="w-5 h-5 text-emerald-500" />
              <span>Ask AI Copilot</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue vs Expense Monthly Trend Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Revenue vs Expense Trend</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Monthly financial performance & profit margin</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-500"><div className="w-3 h-3 rounded-full bg-emerald-500" /> Income</span>
              <span className="flex items-center gap-1.5 text-rose-500"><div className="w-3 h-3 rounded-full bg-rose-500" /> Expense</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_trends}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `$${val / 1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                  formatter={(val) => `$${Number(val).toLocaleString()}`}
                />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#incomeGrad)" />
                <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#expenseGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Expense Distribution Pie Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Expense Distribution</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Category-wise breakdown</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.category_expenses}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="amount"
                  nameKey="category"
                >
                  {data.category_expenses.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(val) => `$${Number(val).toLocaleString()}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="space-y-1.5 mt-2 max-h-24 overflow-y-auto pr-2">
            {data.category_expenses.slice(0, 4).map((cat, idx) => (
              <div key={cat.category} className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-300">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  {cat.category}
                </span>
                <span className="text-slate-900 dark:text-white font-bold">${cat.amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Financial Transactions</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest income and expense entries</p>
          </div>
          <button
            onClick={() => onNavigate('transactions')}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>View All Transactions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">AI Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {data.recent_transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">{tx.date}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {tx.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 truncate max-w-xs">{tx.description || '-'}</td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{tx.payment_method}</td>
                  <td className={`py-3.5 px-4 text-right font-bold text-sm ${tx.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white'}`}>
                    {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {tx.is_anomaly ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/10 text-rose-500 border border-rose-500/30 flex items-center gap-1 justify-center">
                        <ShieldAlert className="w-3 h-3" /> Anomaly
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Normal</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <TransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddTransaction}
      />

      <ImportCSVModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={fetchDashboard}
      />
    </div>
  );
};

export default Dashboard;
