import pandas as pd
from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database import User, Transaction, Budget
from app.routes.auth import get_current_user

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("")
def generate_financial_report(
    report_type: str = Query("pnl", regex="^(pnl|expense|revenue|cashflow|budget_vs_actual)$"),
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)

    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)
    if category and category.lower() != "all":
        query = query.filter(Transaction.category == category)

    txs = query.order_by(Transaction.date.asc()).all()

    tx_dicts = [
        {
            "id": t.id,
            "date": t.date,
            "type": t.type,
            "category": t.category,
            "amount": t.amount,
            "payment_method": t.payment_method,
            "description": t.description
        }
        for t in txs
    ]

    df = pd.DataFrame(tx_dicts) if tx_dicts else pd.DataFrame(columns=["date", "type", "category", "amount"])
    if not df.empty:
        df['amount'] = pd.to_numeric(df['amount'], errors='coerce').fillna(0)

    # 1. Profit & Loss Report
    if report_type == "pnl":
        income_df = df[df['type'] == 'income'] if not df.empty else pd.DataFrame()
        expense_df = df[df['type'] == 'expense'] if not df.empty else pd.DataFrame()

        total_income = float(income_df['amount'].sum()) if not income_df.empty else 0.0
        total_expense = float(expense_df['amount'].sum()) if not expense_df.empty else 0.0
        gross_profit = total_income
        net_profit = total_income - total_expense
        margin = round((net_profit / total_income * 100), 2) if total_income > 0 else 0.0

        inc_by_cat = income_df.groupby('category')['amount'].sum().to_dict() if not income_df.empty else {}
        exp_by_cat = expense_df.groupby('category')['amount'].sum().to_dict() if not expense_df.empty else {}

        return {
            "title": "Profit & Loss Statement",
            "report_type": "pnl",
            "period": f"{start_date or 'Beginning'} to {end_date or 'Present'}",
            "summary": {
                "total_revenue": round(total_income, 2),
                "total_expenses": round(total_expense, 2),
                "net_profit": round(net_profit, 2),
                "profit_margin_pct": margin
            },
            "revenue_breakdown": [{"category": k, "amount": round(v, 2)} for k, v in inc_by_cat.items()],
            "expense_breakdown": [{"category": k, "amount": round(v, 2)} for k, v in exp_by_cat.items()]
        }

    # 2. Expense Report
    elif report_type == "expense":
        expense_df = df[df['type'] == 'expense'] if not df.empty else pd.DataFrame()
        total_expense = float(expense_df['amount'].sum()) if not expense_df.empty else 0.0

        cat_breakdown = []
        if not expense_df.empty:
            cat_grp = expense_df.groupby('category')['amount'].agg(['sum', 'count']).reset_index()
            for _, r in cat_grp.iterrows():
                amt = float(r['sum'])
                cnt = int(r['count'])
                pct = round((amt / total_expense * 100), 1) if total_expense > 0 else 0.0
                cat_breakdown.append({"category": r['category'], "amount": round(amt, 2), "count": cnt, "percentage": pct})
            cat_breakdown.sort(key=lambda x: x['amount'], reverse=True)

        return {
            "title": "Expense Breakdown Report",
            "report_type": "expense",
            "period": f"{start_date or 'Beginning'} to {end_date or 'Present'}",
            "summary": {"total_expenses": round(total_expense, 2), "total_transactions": len(expense_df)},
            "categories": cat_breakdown,
            "transactions": tx_dicts
        }

    # 3. Revenue Report
    elif report_type == "revenue":
        income_df = df[df['type'] == 'income'] if not df.empty else pd.DataFrame()
        total_income = float(income_df['amount'].sum()) if not income_df.empty else 0.0

        cat_breakdown = []
        if not income_df.empty:
            cat_grp = income_df.groupby('category')['amount'].agg(['sum', 'count']).reset_index()
            for _, r in cat_grp.iterrows():
                amt = float(r['sum'])
                cnt = int(r['count'])
                pct = round((amt / total_income * 100), 1) if total_income > 0 else 0.0
                cat_breakdown.append({"category": r['category'], "amount": round(amt, 2), "count": cnt, "percentage": pct})
            cat_breakdown.sort(key=lambda x: x['amount'], reverse=True)

        return {
            "title": "Revenue Analysis Report",
            "report_type": "revenue",
            "period": f"{start_date or 'Beginning'} to {end_date or 'Present'}",
            "summary": {"total_revenue": round(total_income, 2), "total_transactions": len(income_df)},
            "categories": cat_breakdown,
            "transactions": tx_dicts
        }

    # 4. Cash Flow Report
    elif report_type == "cashflow":
        cashflow_series = []
        if not df.empty:
            df['month'] = pd.to_datetime(df['date']).dt.strftime('%b %Y')
            df['period_sort'] = pd.to_datetime(df['date']).dt.to_period('M')
            m_grp = df.groupby(['period_sort', 'month', 'type'])['amount'].sum().unstack(fill_value=0).reset_index()
            
            if 'income' not in m_grp.columns:
                m_grp['income'] = 0.0
            if 'expense' not in m_grp.columns:
                m_grp['expense'] = 0.0

            m_grp = m_grp.sort_values('period_sort')
            cumulative = 0.0
            for _, r in m_grp.iterrows():
                inflow = float(r['income'])
                outflow = float(r['expense'])
                net_flow = inflow - outflow
                cumulative += net_flow
                cashflow_series.append({
                    "month": str(r['month']),
                    "inflow": round(inflow, 2),
                    "outflow": round(outflow, 2),
                    "net_cash_flow": round(net_flow, 2),
                    "closing_balance": round(cumulative, 2)
                })

        return {
            "title": "Cash Flow Statement",
            "report_type": "cashflow",
            "period": f"{start_date or 'Beginning'} to {end_date or 'Present'}",
            "cashflow_series": cashflow_series
        }

    # 5. Budget vs Actual Report
    else:
        budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()
        expense_df = df[df['type'] == 'expense'] if not df.empty else pd.DataFrame()
        cat_actuals = expense_df.groupby('category')['amount'].sum().to_dict() if not expense_df.empty else {}

        items = []
        tot_budget = 0.0
        tot_actual = 0.0
        for b in budgets:
            act = float(cat_actuals.get(b.category, 0.0))
            var = b.amount - act
            pct = round((act / b.amount * 100), 1) if b.amount > 0 else 0.0
            items.append({
                "category": b.category,
                "budget_amount": round(b.amount, 2),
                "actual_amount": round(act, 2),
                "variance": round(var, 2),
                "utilization_pct": pct,
                "status": "Over Budget" if var < 0 else ("Warning" if pct >= 80 else "Within Budget")
            })
            tot_budget += b.amount
            tot_actual += act

        return {
            "title": "Budget vs Actual Performance Report",
            "report_type": "budget_vs_actual",
            "period": f"{start_date or 'Beginning'} to {end_date or 'Present'}",
            "summary": {
                "total_budget": round(tot_budget, 2),
                "total_actual": round(tot_actual, 2),
                "variance": round(tot_budget - tot_actual, 2)
            },
            "category_details": items
        }
