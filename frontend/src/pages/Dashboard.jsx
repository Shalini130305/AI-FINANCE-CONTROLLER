import React, { useState, useEffect, useMemo, useRef } from 'react';
import { dashboardService, transactionService } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import KPICard from '../components/dashboard/KPICard';
import AnomalyAlertBanner from '../components/ai/AnomalyAlertBanner';
import TransactionModal from '../components/transactions/TransactionModal';
import ImportCSVModal from '../components/transactions/ImportCSVModal';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  Plus,
  Upload,
  Bot,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  RefreshCw,
  CalendarDays,
  AlertTriangle,
  Database,
  ReceiptText,
  PieChart as PieIcon,
} from 'lucide-react';

import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

const RANGE_OPTIONS = [
  { label: '3M', value: '3m', months: 3, description: 'Last 3 months' },
  { label: '6M', value: '6m', months: 6, description: 'Last 6 months' },
  { label: '12M', value: '12m', months: 12, description: 'Last 12 months' },
  { label: 'All', value: 'all', months: null, description: 'All time' },
];

const formatMoney = (value, decimals = 0) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value || 0));

const formatCompact = (value) => {
  const num = Number(value || 0);
  const abs = Math.abs(num);
  if (abs >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `$${(num / 1_000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`;
  return `$${Math.round(num)}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const LoadingSkeleton = () => (
  <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-[1600px] mx-auto animate-pulse">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="h-9 w-52 rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-9 w-full sm:w-80 rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-36 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex justify-between">
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="mt-5 h-7 w-36 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-4 h-4 w-40 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="h-60 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800" />
      <div className="lg:col-span-2 h-60 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-96 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800" />
      <div className="h-96 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800" />
    </div>
    <div className="h-72 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800" />
  </div>
);

const Dashboard = ({ onNavigate }) => {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [range, setRange] = useState('12m');
  const [refreshTick, setRefreshTick] = useState(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const hasDataRef = useRef(false);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (hasDataRef.current) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const option = RANGE_OPTIONS.find((opt) => opt.value === range);
        const params = option?.months ? { months: option.months } : {};
        const res = await dashboardService.getOverview(params);
        if (!active) return;
        setData(res);
        hasDataRef.current = true;
      } catch (err) {
        if (active) setError('Failed to load dashboard data. The server may be waking up — try again in a moment.');
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [range, refreshTick]);

  const refreshDashboard = () => setRefreshTick((tick) => tick + 1);

  const handleAddTransaction = async (txData) => {
    try {
      await transactionService.create(txData);
      refreshDashboard();
    } catch (err) {
      alert('Error adding transaction.');
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      await transactionService.seedData();
      refreshDashboard();
    } catch (err) {
      setError('Could not load sample data. Please try again.');
    } finally {
      setIsSeeding(false);
    }
  };

  const pieData = useMemo(() => {
    const categories = data?.category_expenses || [];
    if (categories.length <= 6) return categories;
    const top = categories.slice(0, 5);
    const rest = categories.slice(5);
    const restAmount = rest.reduce((sum, c) => sum + c.amount, 0);
    const restPct = rest.reduce((sum, c) => sum + (c.percentage || 0), 0);
    return [...top, { category: 'Other', amount: Number(restAmount.toFixed(2)), percentage: Number(restPct.toFixed(1)) }];
  }, [data]);

  if (loading && !data) return <LoadingSkeleton />;

  if (error && !data) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="max-w-md w-full p-8 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">Unable to load your dashboard</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error}</p>
          <button
            onClick={refreshDashboard}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 transition"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const activeRange = RANGE_OPTIONS.find((opt) => opt.value === range) || RANGE_OPTIONS[2];
  const isEmpty =
    data.monthly_trends.length === 0 && data.total_revenue === 0 && data.total_expenses === 0;

  const tooltipContentStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    borderRadius: '12px',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.18)',
  };
  const tooltipLabelStyle = {
    color: isDark ? '#94a3b8' : '#64748b',
    fontWeight: 700,
    marginBottom: '4px',
  };
  const tooltipItemStyle = { color: isDark ? '#f8fafc' : '#0f172a' };

  const healthScore = Number(data.health_score || 0);
  const healthTone =
    healthScore >= 85
      ? { ring: 'text-emerald-500', label: 'Excellent Status' }
      : healthScore >= 70
        ? { ring: 'text-indigo-500', label: 'Good Stability' }
        : healthScore >= 55
          ? { ring: 'text-amber-500', label: 'Fair — Watch Spending' }
          : { ring: 'text-rose-500', label: 'Needs Attention' };
  const circumference = 2 * Math.PI * 38;
  const budgetPct = Math.max(0, (data.budget_utilization || 0) * 100);
  const overBudgetCount = (data.budget_progress || []).filter((b) => b.status === 'over_budget').length;
  const budgetBars = (data.budget_progress || []).slice(0, 6);

  const expenseTotal = data.total_expenses || 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 animate-fade-in max-w-[1600px] mx-auto">
      {data.anomalies_count > 0 && (
        <AnomalyAlertBanner
          count={data.anomalies_count}
          onViewInsights={() => onNavigate('insights')}
        />
      )}

      {/* Toolbar: period context + date range + quick actions */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-sm">
            <CalendarDays className="w-4 h-4 text-indigo-500" />
            <span>{activeRange.description}</span>
            {data.monthly_trends.length > 0 && (
              <span className="text-slate-400 dark:text-slate-500 font-medium hidden sm:inline">
                · {data.monthly_trends.length} {data.monthly_trends.length === 1 ? 'month' : 'months'} of data
              </span>
            )}
          </div>
          {refreshing && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-500">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Updating…
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div
            className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
            role="group"
            aria-label="Dashboard date range"
          >
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRange(opt.value)}
                aria-pressed={range === opt.value}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  range === opt.value
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Transaction</span>
            <span className="sm:hidden">Add</span>
          </button>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition border border-slate-200 dark:border-slate-700"
          >
            <Upload className="w-4 h-4 text-indigo-500" />
            <span className="hidden md:inline">Import CSV</span>
            <span className="md:hidden">Import</span>
          </button>

          <button
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition border border-slate-200 dark:border-slate-700"
          >
            <Bot className="w-4 h-4 text-emerald-500" />
            <span className="hidden md:inline">Ask AI Copilot</span>
            <span className="md:hidden">Ask AI</span>
          </button>
        </div>
      </div>

      <div className={`space-y-6 sm:space-y-8 transition-opacity duration-200 ${refreshing ? 'opacity-60' : 'opacity-100'}`}>
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isEmpty ? (
          <div className="p-8 sm:p-12 rounded-2xl bg-white dark:bg-[#1e293b] border border-dashed border-slate-300 dark:border-slate-700 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <ReceiptText className="w-7 h-7" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">No transactions yet</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Add your first income or expense, import a bank CSV, or load a realistic 12-month sample dataset to see your dashboard come alive.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25"
              >
                <Plus className="w-4 h-4" /> Add Transaction
              </button>
              <button
                onClick={handleSeed}
                disabled={isSeeding}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200 dark:border-slate-700 disabled:opacity-50"
              >
                <Database className={`w-4 h-4 text-emerald-500 ${isSeeding ? 'animate-spin' : ''}`} />
                {isSeeding ? 'Loading sample data…' : 'Seed Sample Data'}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
              <KPICard
                title="Revenue"
                amount={data.total_revenue}
                changePercentage={data.revenue_kpi?.change_percentage}
                trend={data.revenue_kpi?.trend}
                icon={DollarSign}
                color="emerald"
                subtitle="Selected period · vs previous month"
              />

              <KPICard
                title="Expenses"
                amount={data.total_expenses}
                changePercentage={data.expense_kpi?.change_percentage}
                trend={data.expense_kpi?.trend}
                icon={TrendingDown}
                color="rose"
                positiveIsGood={false}
                subtitle="Selected period · vs previous month"
              />

              <KPICard
                title="Net Profit"
                amount={data.net_profit}
                changePercentage={data.profit_kpi?.change_percentage}
                trend={data.profit_kpi?.trend}
                icon={TrendingUp}
                color={data.net_profit >= 0 ? 'emerald' : 'rose'}
                subtitle="Selected period · vs previous month"
              />

              <KPICard
                title="Operating Cash Flow"
                amount={data.cash_flow}
                changePercentage={data.cashflow_kpi?.change_percentage}
                trend={data.cashflow_kpi?.trend}
                icon={Wallet}
                color="indigo"
                subtitle="Selected period · vs previous month"
              />
            </div>

            {/* Financial Health + Budget Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Health Score Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Financial Health Score
                  </span>
                  <div className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-[11px] font-bold flex items-center gap-1 shrink-0">
                    <Sparkles className="w-3.5 h-3.5" /> AI Evaluated
                  </div>
                </div>

                <div className="my-4 flex items-center gap-5">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 96 96">
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-slate-100 dark:text-slate-800"
                        fill="transparent"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        stroke="currentColor"
                        strokeWidth="8"
                        className={`${healthTone.ring} transition-all duration-700`}
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - Math.min(Math.max(healthScore, 0), 100) / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                      {Math.round(healthScore)}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {healthTone.label}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {data.has_budgets ? (
                        <>
                          Budget utilization is at{' '}
                          <span className="font-bold text-slate-900 dark:text-white">
                            {budgetPct.toFixed(0)}%
                          </span>{' '}
                          {overBudgetCount > 0 && (
                            <span className="text-rose-500 font-semibold">
                              · {overBudgetCount} over budget
                            </span>
                          )}
                        </>
                      ) : (
                        'Set budgets to include adherence in your score.'
                      )}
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

              {/* Budget Progress Card */}
              <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Budget Progress</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {data.budget_month
                        ? `${data.budget_month} spending vs monthly limits`
                        : 'Monthly spending vs category limits'}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate('budgets')}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0"
                  >
                    <span>Manage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {data.has_budgets && budgetBars.length > 0 ? (
                  <>
                    <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 max-h-[240px] overflow-y-auto pr-1">
                      {budgetBars.map((b) => {
                        const barTone =
                          b.status === 'over_budget'
                            ? 'bg-rose-500'
                            : b.status === 'warning'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500';
                        const badgeTone =
                          b.status === 'over_budget'
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            : b.status === 'warning'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
                        return (
                          <div key={b.id ?? b.category} className="min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                                {b.category}
                                {b.period === 'yearly' && (
                                  <span className="ml-1.5 text-[10px] font-semibold text-slate-400">yearly ÷12</span>
                                )}
                              </span>
                              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold shrink-0 ${badgeTone}`}>
                                {Number(b.percentage_used || 0).toFixed(0)}%
                              </span>
                            </div>
                            <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${barTone}`}
                                style={{ width: `${Math.min(Math.max(b.percentage_used || 0, 0), 100)}%` }}
                              />
                            </div>
                            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">
                                {formatMoney(b.spent)} of {formatMoney(b.monthly_limit)}
                              </span>
                              <span
                                className={`font-semibold shrink-0 ${
                                  b.remaining < 0 ? 'text-rose-500' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {b.remaining < 0
                                  ? `Over by ${formatMoney(Math.abs(b.remaining))}`
                                  : `${formatMoney(b.remaining)} left`}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>
                        {budgetBars.length < data.budget_progress.length
                          ? `Top ${budgetBars.length} of ${data.budget_progress.length} budgets by usage`
                          : `${data.budget_progress.length} active ${data.budget_progress.length === 1 ? 'budget' : 'budgets'}`}
                      </span>
                      <span>Overall: {budgetPct.toFixed(0)}% used</span>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                      <PieIcon className="w-5 h-5" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">No budgets configured yet</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                      Set monthly or yearly limits per category to track progress and catch overruns early.
                    </p>
                    <button
                      onClick={() => onNavigate('budgets')}
                      className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 transition"
                    >
                      <Plus className="w-3.5 h-3.5" /> Create Budget
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Main Analytics Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Revenue / Expense / Profit Trend */}
              <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Revenue vs Expense Trend</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Monthly income, spending, and resulting profit</p>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-semibold flex-wrap">
                    <span className="flex items-center gap-1.5 text-emerald-500">
                      <span className="w-3 h-3 rounded-full bg-emerald-500" /> Revenue
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-500">
                      <span className="w-3 h-3 rounded-full bg-rose-500" /> Expense
                    </span>
                    <span className="flex items-center gap-1.5 text-indigo-500">
                      <span className="w-3 h-0.5 rounded-full bg-indigo-500" /> Profit
                    </span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data.monthly_trends} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                      <defs>
                        <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e2e8f0'} opacity={0.6} />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={formatCompact}
                        width={62}
                      />
                      <Tooltip
                        contentStyle={tooltipContentStyle}
                        labelStyle={tooltipLabelStyle}
                        itemStyle={tooltipItemStyle}
                        formatter={(value, name) => [formatMoney(value, 2), name]}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#incomeGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="expense"
                        name="Expense"
                        stroke="#f43f5e"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#expenseGrad)"
                      />
                      <Line
                        type="monotone"
                        dataKey="profit"
                        name="Profit"
                        stroke="#6366f1"
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                        dot={{ r: 3, strokeWidth: 2, fill: isDark ? '#1e293b' : '#ffffff' }}
                        activeDot={{ r: 5 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category Expense Distribution Donut */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                <div className="mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Expense Distribution</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Category-wise breakdown for selected period</p>
                </div>

                {pieData.length > 0 ? (
                  <>
                    <div className="relative h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={62}
                            outerRadius={88}
                            paddingAngle={3}
                            dataKey="amount"
                            nameKey="category"
                            stroke="none"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={tooltipContentStyle}
                            labelStyle={tooltipLabelStyle}
                            itemStyle={tooltipItemStyle}
                            formatter={(value, name) => [formatMoney(value, 2), name]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Total Spend
                        </span>
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {formatCompact(expenseTotal)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 mt-2 max-h-44 overflow-y-auto pr-1">
                      {pieData.map((cat, idx) => (
                        <div key={cat.category} className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-300">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                            />
                            <span className="truncate">{cat.category}</span>
                          </span>
                          <span className="flex items-center gap-2 shrink-0">
                            <span className="text-slate-400 dark:text-slate-500 text-[11px] font-bold">
                              {Number(cat.percentage || 0).toFixed(0)}%
                            </span>
                            <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                              {formatMoney(cat.amount)}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-center py-10">
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[200px]">
                      No expenses recorded in this period.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Transactions Table */}
            <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Financial Transactions</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Latest income and expense entries in selected period</p>
                </div>
                <button
                  onClick={() => onNavigate('transactions')}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto -mx-5 sm:mx-0 px-5 sm:px-0">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3 px-4 first:pl-0">Date</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4 hidden md:table-cell">Payment Method</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-center last:pr-0">AI Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {data.recent_transactions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500 dark:text-slate-400 font-medium">
                          No transactions recorded in this period.
                        </td>
                      </tr>
                    ) : (
                      data.recent_transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                          <td className="py-3.5 px-4 first:pl-0 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            {formatDate(tx.date)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {tx.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 truncate max-w-[220px]">
                            {tx.description || '-'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 hidden md:table-cell whitespace-nowrap">
                            {tx.payment_method}
                          </td>
                          <td
                            className={`py-3.5 px-4 text-right font-bold text-sm tabular-nums whitespace-nowrap ${
                              tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'
                            }`}
                          >
                            {tx.type === 'income' ? '+' : '-'}
                            {formatMoney(tx.amount, 2)}
                          </td>
                          <td className="py-3.5 px-4 text-center last:pr-0">
                            {tx.is_anomaly ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/10 text-rose-500 border border-rose-500/30 inline-flex items-center gap-1 justify-center whitespace-nowrap">
                                <ShieldAlert className="w-3 h-3" /> Anomaly
                              </span>
                            ) : (
                              <span className="text-slate-400 text-[11px]">Normal</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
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
        onSuccess={refreshDashboard}
      />
    </div>
  );
};

export default Dashboard;
