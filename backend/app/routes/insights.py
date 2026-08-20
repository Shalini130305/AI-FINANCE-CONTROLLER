import pandas as pd
from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database import User, Transaction, Budget
from app.routes.auth import get_current_user
from app.ai.anomaly_detector import anomaly_detector
from app.ai.forecaster import financial_forecaster
from app.ai.financial_advisor import financial_advisor

router = APIRouter(prefix="/api/insights", tags=["AI Insights"])


@router.get("")
def get_ai_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    txs = db.query(Transaction).filter(Transaction.user_id == current_user.id).order_by(Transaction.date.desc()).all()
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()

    tx_dicts = [
        {
            "id": t.id,
            "date": t.date,
            "type": t.type,
            "category": t.category,
            "amount": t.amount,
            "payment_method": t.payment_method,
            "description": t.description or "",
            "is_anomaly": t.is_anomaly,
            "anomaly_score": t.anomaly_score,
            "anomaly_reason": t.anomaly_reason
        }
        for t in txs
    ]

    # Re-run anomaly detector if needed
    processed_txs = anomaly_detector.detect_anomalies(tx_dicts)

    df = pd.DataFrame(processed_txs) if processed_txs else pd.DataFrame()
    
    total_rev = float(df[df['type'] == 'income']['amount'].sum()) if not df.empty and 'type' in df else 0.0
    total_exp = float(df[df['type'] == 'expense']['amount'].sum()) if not df.empty and 'type' in df else 0.0

    total_budget_limit = sum(b.amount for b in budgets)
    budget_util = (total_exp / total_budget_limit) if total_budget_limit > 0 else (0.80 if total_exp > 0 else 0.0)

    # Filter anomaly objects
    anomalies_list = []
    if not df.empty and 'is_anomaly' in df:
        anom_df = df[df['is_anomaly'] == True]
        for _, r in anom_df.iterrows():
            amt = float(r['amount'])
            cat = str(r['category'])
            reason = str(r.get('anomaly_reason') or f"Unusual amount of ${amt:,.2f} in {cat}")

            anomalies_list.append({
                "id": int(r['id']),
                "date": str(r['date']),
                "category": cat,
                "amount": amt,
                "description": str(r.get('description', '')),
                "severity": "high" if amt > 3000 else "medium",
                "what_happened": f"A spike in '{cat}' spending was registered at ${amt:,.2f} on {r['date']}.",
                "why_it_matters": f"This single transaction deviates significantly from your baseline expenditure pattern. {reason}",
                "recommended_action": f"Verify receipt for '{cat}' and set an automated spending guardrail."
            })

    # ML Forecast
    forecast_res = financial_forecaster.forecast(processed_txs, months_ahead=3)

    # Health score
    health_res = financial_advisor.calculate_health_score(
        total_revenue=total_rev,
        total_expenses=total_exp,
        budget_utilization=budget_util,
        anomalies_count=len(anomalies_list),
        transactions_count=len(processed_txs)
    )

    # Executive Summary
    exec_summary = financial_advisor.generate_executive_summary(processed_txs, [b.__dict__ for b in budgets], anomalies_list)

    # Cost-saving opportunities
    cost_savings = []
    if not df.empty and 'type' in df:
        exp_df = df[df['type'] == 'expense']
        if not exp_df.empty:
            cat_totals = exp_df.groupby('category')['amount'].sum().sort_values(ascending=False)
            top_cat = cat_totals.index[0]
            top_amt = float(cat_totals.iloc[0])

            cost_savings.append({
                "title": f"Consolidate '{top_cat}' Subscriptions & Vendor Contracts",
                "category": top_cat,
                "potential_savings": round(top_amt * 0.15, 2),
                "description": f"Spending in '{top_cat}' accounts for ${top_amt:,.2f}. Re-negotiating enterprise vendor plans or auditing dormant seats can cut up to 15%.",
                "action": "Audit top 3 vendor invoices in this category."
            })

            if len(cat_totals) >= 2:
                second_cat = cat_totals.index[1]
                second_amt = float(cat_totals.iloc[1])
                cost_savings.append({
                    "title": f"Optimize '{second_cat}' Usage & Resource Allocation",
                    "category": second_cat,
                    "potential_savings": round(second_amt * 0.12, 2),
                    "description": f"Second highest expense category '{second_cat}' reached ${second_amt:,.2f}. Enabling auto-shutdown or bulk purchasing saves 12%.",
                    "action": "Set monthly threshold alerts."
                })

    if not cost_savings:
        cost_savings.append({
            "title": "Establish Category Budget Thresholds",
            "category": "General",
            "potential_savings": 500.0,
            "description": "Setting proactive budgets for recurring expense categories prevents budget overruns.",
            "action": "Create budget caps in the Budgets section."
        })

    # Budget warning list
    budget_warnings = []
    cat_expenses = df[df['type'] == 'expense'].groupby('category')['amount'].sum().to_dict() if not df.empty and 'type' in df else {}
    for b in budgets:
        spent = float(cat_expenses.get(b.category, 0.0))
        pct = (spent / b.amount * 100) if b.amount > 0 else 0.0
        if pct >= 80:
            budget_warnings.append({
                "category": b.category,
                "budget_amount": b.amount,
                "spent_amount": spent,
                "percentage_used": round(pct, 1),
                "status": "over_budget" if pct >= 100 else "warning",
                "message": f"Category '{b.category}' has reached {pct:.1f}% of its allocated budget limit (${b.amount:,.2f})."
            })

    return {
        "health_score": health_res,
        "anomalies": anomalies_list,
        "forecast": forecast_res,
        "cost_saving_opportunities": cost_savings,
        "budget_warnings": budget_warnings,
        "executive_summary": exec_summary
    }
