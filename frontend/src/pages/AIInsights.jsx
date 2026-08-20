import React, { useState, useEffect } from 'react';
import { aiService } from '../services/api';
import { 
  BrainCircuit, 
  Sparkles, 
  ShieldAlert, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Lightbulb, 
  FileText,
  AlertTriangle,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const AIInsights = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await aiService.getInsights();
      setData(res);
    } catch (err) {
      console.error("Fetch insights error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const handleRunDeepAnalysis = async () => {
    setAnalyzing(true);
    try {
      await aiService.triggerAnalysis();
      await fetchInsights();
    } catch (err) {
      alert("Error triggering deep analysis.");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Running ML Anomaly Detection & Forecasting...</p>
        </div>
      </div>
    );
  }

  if (!data) return <div className="p-8 text-center text-slate-500">Failed to load AI Insights</div>;

  // Prepare ML Forecast Chart Data
  const forecastChartData = (data.forecast?.forecast_months || []).map((month, idx) => ({
    month,
    PredictedExpense: data.forecast?.predicted_expenses?.[idx] || 0,
    PredictedRevenue: data.forecast?.predicted_revenue?.[idx] || 0,
    PredictedNetProfit: data.forecast?.predicted_net_profit?.[idx] || 0,
  }));

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-indigo-500" />
            <span>AI Financial Intelligence & Machine Learning Insights</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Scikit-Learn IsolationForest anomaly detection, time-series forecasting, and executive diagnostics.
          </p>
        </div>

        <button
          onClick={handleRunDeepAnalysis}
          disabled={analyzing}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/25 hover:from-indigo-500 hover:to-indigo-400 transition disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
          <span>{analyzing ? 'Processing ML Model...' : 'Re-Run Deep AI Diagnostics'}</span>
        </button>
      </div>

      {/* Health Score & Executive Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Financial Health Rating
            </span>
            <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              {data.health_score?.grade}
            </span>
          </div>

          <div className="my-6 text-center">
            <div className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              {data.health_score?.score}
              <span className="text-lg font-normal text-slate-400">/100</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 px-4">
              {data.health_score?.summary}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5 font-medium">
            <div className="flex justify-between">
              <span className="text-slate-500">Profit Margin Score:</span>
              <span className="font-bold text-slate-900 dark:text-white">{data.health_score?.breakdown?.profit_margin_score}/100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Budget Adherence Score:</span>
              <span className="font-bold text-slate-900 dark:text-white">{data.health_score?.breakdown?.budget_adherence_score}/100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Anomaly Resilience:</span>
              <span className="font-bold text-slate-900 dark:text-white">{data.health_score?.breakdown?.anomaly_resilience_score}/100</span>
            </div>
          </div>
        </div>

        {/* Executive Summary Card */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-indigo-500" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">AI Monthly Executive Summary</h4>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium whitespace-pre-line">
              {data.executive_summary}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Generated from live ledger database</span>
            <span className="font-semibold text-indigo-500">Natural Language Synthesis</span>
          </div>
        </div>
      </div>

      {/* Spending Anomalies Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-rose-500" />
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Detected Spending Anomalies ({data.anomalies?.length || 0})
          </h4>
        </div>

        {data.anomalies?.length === 0 ? (
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>No abnormal or suspicious transactions detected. All recorded expenses align with historical baseline models.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.anomalies.map((anom) => (
              <div key={anom.id} className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border-l-4 border-l-rose-500 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-500/10 text-rose-500 border border-rose-500/30 uppercase">
                    {anom.category}
                  </span>
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    ${anom.amount.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">What Happened:</span>
                    <p className="text-slate-600 dark:text-slate-400">{anom.what_happened}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">Why It Matters:</span>
                    <p className="text-slate-600 dark:text-slate-400">{anom.why_it_matters}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 font-semibold">
                    <span className="font-bold block text-slate-900 dark:text-white">Recommended Action:</span>
                    <p>{anom.recommended_action}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Predictive ML Forecasting Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              <span>3-Month ML Expense & Revenue Forecast</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ridge Regression Time-Series Model (Confidence: {(data.forecast?.confidence_score * 100).toFixed(0)}%)</p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `$${val / 1000}k`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                formatter={(val) => `$${Number(val).toLocaleString()}`}
              />
              <Legend />
              <Line type="monotone" dataKey="PredictedRevenue" stroke="#10b981" strokeWidth={3} name="Predicted Revenue" />
              <Line type="monotone" dataKey="PredictedExpense" stroke="#f43f5e" strokeWidth={3} name="Predicted Expense" />
              <Line type="monotone" dataKey="PredictedNetProfit" stroke="#6366f1" strokeWidth={3} strokeDasharray="5 5" name="Predicted Net Profit" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cost Saving AI Recommendations Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h4 className="text-base font-bold text-slate-900 dark:text-white">AI Cost-Saving Recommendations</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.cost_saving_opportunities?.map((opp, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h5 className="text-sm font-bold text-slate-900 dark:text-white">{opp.title}</h5>
                  <span className="px-2 py-0.5 rounded text-xs font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    Est. Save: ${opp.potential_savings?.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1">{opp.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                <span>Action Item: {opp.action}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
