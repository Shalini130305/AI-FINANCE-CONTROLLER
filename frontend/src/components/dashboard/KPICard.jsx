import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const COLOR_STYLES = {
  emerald: {
    icon: 'from-emerald-500 to-teal-600 shadow-emerald-500/25',
    ring: 'hover:border-emerald-500/40',
  },
  rose: {
    icon: 'from-rose-500 to-pink-600 shadow-rose-500/25',
    ring: 'hover:border-rose-500/40',
  },
  amber: {
    icon: 'from-amber-500 to-orange-600 shadow-amber-500/25',
    ring: 'hover:border-amber-500/40',
  },
  indigo: {
    icon: 'from-indigo-500 to-violet-600 shadow-indigo-500/25',
    ring: 'hover:border-indigo-500/40',
  },
};

const KPICard = ({
  title,
  amount,
  changePercentage,
  trend,
  icon: Icon,
  color = 'indigo',
  formatCurrency = true,
  subtitle = 'vs previous month',
  positiveIsGood = true,
}) => {
  const style = COLOR_STYLES[color] || COLOR_STYLES.indigo;
  const hasChange =
    changePercentage !== undefined &&
    changePercentage !== null &&
    !Number.isNaN(Number(changePercentage));
  const changeValue = hasChange ? Number(changePercentage) : 0;
  const isFlat = !hasChange || trend === 'flat' || changeValue === 0;
  const isUp = trend === 'up' || (!trend && changeValue > 0);
  const isGood = positiveIsGood ? isUp : !isUp;

  const badgeClass = isFlat
    ? 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20'
    : isGood
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';

  const ChangeIcon = isFlat ? Minus : isUp ? TrendingUp : TrendingDown;

  const displayAmount = formatCurrency
    ? new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(Number(amount || 0))
    : amount;

  return (
    <div
      className={`group p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 ${style.ring}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        <div
          className={`p-2.5 sm:p-3 rounded-xl bg-gradient-to-br ${style.icon} text-white shadow-lg`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl lg:text-[1.7rem] font-extrabold text-slate-900 dark:text-white tracking-tight tabular-nums truncate">
          {displayAmount}
        </h3>

        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {hasChange && !isFlat && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md border ${badgeClass}`}
            >
              <ChangeIcon className="w-3.5 h-3.5" />
              {Math.abs(changeValue).toFixed(1)}%
            </span>
          )}
          {hasChange && isFlat && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md border ${badgeClass}`}
            >
              <Minus className="w-3.5 h-3.5" />
              Flat
            </span>
          )}
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
            {hasChange ? subtitle : 'No prior month to compare'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default KPICard;
