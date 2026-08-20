import React, { useState, useEffect } from 'react';
import { reportsService } from '../services/api';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Filter, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle2,
  PieChart
} from 'lucide-react';

const Reports = () => {
  const [reportType, setReportType] = useState('pnl');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState('all');
  
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await reportsService.getReport({
        report_type: reportType,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        category: category !== 'all' ? category : undefined
      });
      setReportData(res);
    } catch (err) {
      console.error("Fetch report error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, startDate, endDate, category]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in print:p-0">
      {/* Header Controls (Hidden on print) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-indigo-500" />
            <span>Financial Statements & Reporting Engine</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Auditable Profit & Loss, Cash Flow, and Budget Variance Statements
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
          >
            <Printer className="w-4 h-4 text-indigo-500" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Selector Tabs (Hidden on print) */}
      <div className="p-1 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap gap-1 print:hidden">
        {[
          { id: 'pnl', label: 'Profit & Loss (P&L)' },
          { id: 'expense', label: 'Expense Report' },
          { id: 'revenue', label: 'Revenue Report' },
          { id: 'cashflow', label: 'Cash Flow Statement' },
          { id: 'budget_vs_actual', label: 'Budget vs Actual' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex-1 min-w-[130px] ${
              reportType === tab.id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Bar (Hidden on print) */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium text-xs focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium text-xs focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Category Filter</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium text-xs focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="Cloud Infrastructure">Cloud Infrastructure</option>
            <option value="Salaries & Payroll">Salaries & Payroll</option>
            <option value="Software Licenses">Software Licenses</option>
            <option value="Marketing & Ads">Marketing & Ads</option>
            <option value="Office Rent">Office Rent</option>
          </select>
        </div>
      </div>

      {/* Main Report Document Container */}
      {loading ? (
        <div className="p-8 text-center text-slate-500">Generating report statement...</div>
      ) : !reportData ? (
        <div className="p-8 text-center text-slate-500">No report data available</div>
      ) : (
        <div className="p-8 rounded-3xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 print:border-none print:shadow-none print:bg-white print:text-black">
          {/* Document Title Header */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase">Official Financial Report</span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white print:text-black mt-1">{reportData.title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Reporting Period: {reportData.period}</p>
            </div>
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-slate-400">Generated by AI Finance Controller</span>
              <p className="text-[11px] text-slate-500">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          {/* 1. Profit & Loss Layout */}
          {reportType === 'pnl' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 font-bold uppercase">Total Revenue</span>
                  <h4 className="text-xl font-extrabold text-emerald-500 mt-1">${reportData.summary?.total_revenue?.toLocaleString()}</h4>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 font-bold uppercase">Total Expenses</span>
                  <h4 className="text-xl font-extrabold text-rose-500 mt-1">${reportData.summary?.total_expenses?.toLocaleString()}</h4>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 font-bold uppercase">Net Profit</span>
                  <h4 className={`text-xl font-extrabold mt-1 ${reportData.summary?.net_profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    ${reportData.summary?.net_profit?.toLocaleString()}
                  </h4>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 font-bold uppercase">Profit Margin</span>
                  <h4 className="text-xl font-extrabold text-indigo-500 mt-1">{reportData.summary?.profit_margin_pct}%</h4>
                </div>
              </div>

              {/* Expense Breakdown List */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Operating Expense Breakdown</h4>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {reportData.expense_breakdown?.map((item) => (
                      <tr key={item.category}>
                        <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{item.category}</td>
                        <td className="py-2.5 text-right font-bold text-slate-900 dark:text-white">${item.amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. Expense / Revenue Layout */}
          {(reportType === 'expense' || reportType === 'revenue') && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">
                  Total {reportType === 'expense' ? 'Expenses' : 'Revenue'}
                </span>
                <h4 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  ${(reportData.summary?.total_expenses || reportData.summary?.total_revenue)?.toLocaleString()}
                </h4>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Category Distribution</h4>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5 text-center">Transactions Count</th>
                      <th className="py-2.5 text-right">Percentage</th>
                      <th className="py-2.5 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {reportData.categories?.map((cat) => (
                      <tr key={cat.category}>
                        <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{cat.category}</td>
                        <td className="py-2.5 text-center text-slate-500">{cat.count}</td>
                        <td className="py-2.5 text-right font-bold text-indigo-500">{cat.percentage}%</td>
                        <td className="py-2.5 text-right font-bold text-slate-900 dark:text-white">${cat.amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. Cash Flow Statement */}
          {reportType === 'cashflow' && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Monthly Cash Inflow & Outflow</h4>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                    <th className="py-2.5">Month</th>
                    <th className="py-2.5 text-right text-emerald-500">Inflow (+)</th>
                    <th className="py-2.5 text-right text-rose-500">Outflow (-)</th>
                    <th className="py-2.5 text-right">Net Cash Flow</th>
                    <th className="py-2.5 text-right">Closing Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {reportData.cashflow_series?.map((item) => (
                    <tr key={item.month}>
                      <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{item.month}</td>
                      <td className="py-2.5 text-right font-bold text-emerald-500">+${item.inflow.toLocaleString()}</td>
                      <td className="py-2.5 text-right font-bold text-rose-500">-${item.outflow.toLocaleString()}</td>
                      <td className={`py-2.5 text-right font-bold ${item.net_cash_flow >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        ${item.net_cash_flow.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right font-black text-slate-900 dark:text-white">${item.closing_balance.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. Budget vs Actual Statement */}
          {reportType === 'budget_vs_actual' && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Category Variance Analysis</h4>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                    <th className="py-2.5">Category</th>
                    <th className="py-2.5 text-right">Budgeted ($)</th>
                    <th className="py-2.5 text-right">Actual Spent ($)</th>
                    <th className="py-2.5 text-right">Variance ($)</th>
                    <th className="py-2.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {reportData.category_details?.map((item) => (
                    <tr key={item.category}>
                      <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{item.category}</td>
                      <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">${item.budget_amount.toLocaleString()}</td>
                      <td className="py-2.5 text-right font-bold text-slate-900 dark:text-white">${item.actual_amount.toLocaleString()}</td>
                      <td className={`py-2.5 text-right font-bold ${item.variance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        ${item.variance.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          item.status === 'Over Budget' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/30' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;
