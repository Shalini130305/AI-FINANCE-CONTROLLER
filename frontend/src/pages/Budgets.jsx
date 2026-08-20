import React, { useState, useEffect } from 'react';
import { budgetService } from '../services/api';
import BudgetModal from '../components/budgets/BudgetModal';
import { 
  PieChart, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Trash2, 
  Edit3, 
  DollarSign,
  ShieldAlert
} from 'lucide-react';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const res = await budgetService.getAll();
      setBudgets(res);
    } catch (err) {
      console.error("Fetch budgets error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSaveBudget = async (bData) => {
    try {
      await budgetService.createOrUpdate(bData);
      fetchBudgets();
    } catch (err) {
      alert("Failed to save budget");
    }
  };

  const handleDeleteBudget = async (id) => {
    if (window.confirm("Are you sure you want to remove this budget limit?")) {
      try {
        await budgetService.delete(id);
        fetchBudgets();
      } catch (err) {
        alert("Failed to delete budget");
      }
    }
  };

  // Metrics
  const totalBudgeted = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalSpent = budgets.reduce((acc, b) => acc + b.spent, 0);
  const totalRemaining = totalBudgeted - totalSpent;
  const overallPct = totalBudgeted > 0 ? (totalSpent / totalBudgeted * 100) : 0;

  const overBudgetCats = budgets.filter(b => b.status === 'over_budget');
  const warningCats = budgets.filter(b => b.status === 'warning');

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Category Budget Limits</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Set spending limits and prevent overruns</p>
        </div>

        <button
          onClick={() => {
            setEditingBudget(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Set Category Budget</span>
        </button>
      </div>

      {/* Budget Overrun Warnings */}
      {(overBudgetCats.length > 0 || warningCats.length > 0) && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <ShieldAlert className="w-5 h-5" />
            <span>Budget Overrun Alerts Detected</span>
          </div>
          <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 pl-7">
            {overBudgetCats.map(b => (
              <p key={b.id}>
                • <strong className="text-rose-500">{b.category}</strong>: Exceeded limit! Spent ${b.spent.toLocaleString()} of ${b.amount.toLocaleString()} ({b.percentage_used.toFixed(0)}%).
              </p>
            ))}
            {warningCats.map(b => (
              <p key={b.id}>
                • <strong className="text-amber-500">{b.category}</strong>: Reached {b.percentage_used.toFixed(0)}% of threshold limit (${b.amount.toLocaleString()}).
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Allocated Budget</span>
          <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">${totalBudgeted.toLocaleString()}</h3>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Spent to Date</span>
          <h3 className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">${totalSpent.toLocaleString()}</h3>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Overall Remaining Budget</span>
          <h3 className={`text-3xl font-extrabold mt-2 ${totalRemaining >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            ${totalRemaining.toLocaleString()}
          </h3>
        </div>
      </div>

      {/* Category Budget Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((b) => {
          const isOver = b.status === 'over_budget';
          const isWarn = b.status === 'warning';
          
          return (
            <div key={b.id} className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-base font-bold text-slate-900 dark:text-white">{b.category}</span>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase ${
                    isOver ? 'bg-rose-500/10 text-rose-500 border border-rose-500/30' :
                    isWarn ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30' :
                    'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30'
                  }`}>
                    {isOver ? 'Over Budget' : isWarn ? 'Warning 80%+' : 'On Track'}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mt-4">
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Spent: </span>
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white">${b.spent.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 dark:text-slate-400">Limit: </span>
                    <span className="text-sm font-bold text-slate-600 dark:text-slate-300">${b.amount.toLocaleString()}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? 'bg-rose-500' : isWarn ? 'bg-amber-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${Math.min(b.percentage_used, 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1.5">
                    <span>{b.percentage_used.toFixed(0)}% Used</span>
                    <span>
                      {b.remaining >= 0 ? `$${b.remaining.toLocaleString()} left` : `$${Math.abs(b.remaining).toLocaleString()} over`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  onClick={() => {
                    setEditingBudget(b);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteBudget(b.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        onSubmit={handleSaveBudget}
        initialData={editingBudget}
      />
    </div>
  );
};

export default Budgets;
