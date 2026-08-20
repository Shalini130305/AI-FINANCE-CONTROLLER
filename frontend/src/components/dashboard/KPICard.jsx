import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const KPICard = ({ title, amount, changePercentage, trend, icon: Icon, color, formatCurrency = true, subtitle }) => {
  const isPositive = trend === 'up';
  
  const getColorClasses = (col) => {
    switch (col) {
      case 'emerald':
        return {
          bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
          gradient: 'from-emerald-500 to-teal-600',
        };
      case 'rose':
        return {
          bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
          gradient: 'from-rose-500 to-pink-600',
        };
      case 'amber':
        return {
          bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
          gradient: 'from-amber-500 to-orange-600',
        };
      default: // indigo
        return {
          bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
          gradient: 'from-indigo-500 to-violet-600',
        };
    }
  };

  const style = getColorClasses(color);

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-3 rounded-xl ${style.bg} border`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {formatCurrency
            ? `$${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : amount}
        </h3>

        <div className="mt-3 flex items-center gap-2">
          {changePercentage !== undefined && (
            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md ${
              isPositive
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
            }`}>
              {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {Math.abs(changePercentage)}%
            </span>
          )}
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {subtitle || 'vs previous month'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default KPICard;
