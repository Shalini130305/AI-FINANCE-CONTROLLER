import React from 'react';
import { AlertTriangle, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';

const AnomalyAlertBanner = ({ count, onViewInsights }) => {
  if (!count || count <= 0) return null;

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>AI Anomaly Alert Detected</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white">
              {count} {count === 1 ? 'Event' : 'Events'}
            </span>
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Scikit-Learn ML engine flagged suspicious or unoptimized transactions requiring financial review.
          </p>
        </div>
      </div>

      <button
        onClick={onViewInsights}
        className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition shadow-md shadow-amber-500/20 flex items-center gap-2 shrink-0 self-start sm:self-auto"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Review AI Insights</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default AnomalyAlertBanner;
