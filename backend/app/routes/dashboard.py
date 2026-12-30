import datetime
from typing import Dict, Any, Optional

import pandas as pd
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database import User, Transaction, Budget
from app.models.schemas import DashboardOverview, KPIMetric, TransactionOut
from app.routes.auth import get_current_user
from app.ai.financial_advisor import financial_advisor

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


def _pct_change(current: float, previous: Optional[float]) -> Optional[float]:
    """Percentage change vs previous period. None when there is no usable baseline."""
    if previous is None or previous == 0:
        return None
    return round((current - previous) / abs(previous) * 100, 1)


def _trend(change: Optional[float]) -> str:
    if change is None or change == 0:
        return "flat"
    return "up" if change > 0 else "down"


def _kpi(value: float, change: Optional[float]) -> KPIMetric:
    return KPIMetric(
        value=round(value, 2),
        change_percentage=change,
        trend=_trend(change),
    )


def _build_budget_progress(
    budgets: list[Budget],
    month_expenses_by_category: Dict[str, float],
) -> list[Dict[str, Any]]:
    """Compare the anchor month's spending against monthly-equivalent budget limits."""
    progress: list[Dict[str, Any]] = []
    for b in budgets:
        monthly_limit = b.amount if b.period == "monthly" else b.amount / 12.0
        spent = float(month_expenses_by_category.get(b.category, 0.0))
        percentage_used = round((spent / monthly_limit) * 100, 1) if monthly_limit > 0 else 0.0
        if percentage_used >= 100:
            status = "over_budget"
        elif percentage_used >= 80:
            status = "warning"
        else:
            status = "on_track"
        progress.append({
            "id": b.id,
            "category": b.category,
            "period": b.period,
            "amount": round(b.amount, 2),
            "monthly_limit": round(monthly_limit, 2),
            "spent": round(spent, 2),
            "remaining": round(monthly_limit - spent, 2),
            "percentage_used": percentage_used,
            "status": status,
        })
    progress.sort(key=lambda item: item["percentage_used"], reverse=True)
    return progress


@router.get("", response_model=DashboardOverview)
def get_dashboard_data(
    months: Optional[int] = Query(default=None, ge=1, le=120),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == current_user.id)
        .order_by(Transaction.date.desc(), Transaction.id.desc())
        .all()
    )
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()
    has_budgets = len(budgets) > 0

    if not transactions:
        empty_kpi = KPIMetric(value=0.0, change_percentage=None, trend="flat")
        budget_progress = _build_budget_progress(budgets, {})
        return DashboardOverview(
            total_revenue=0.0,
            total_expenses=0.0,
            net_profit=0.0,
            cash_flow=0.0,
            budget_utilization=0.0,
            health_score=100.0,
            revenue_kpi=empty_kpi,
            expense_kpi=empty_kpi,
            profit_kpi=empty_kpi,
            cashflow_kpi=empty_kpi,
            monthly_trends=[],
            category_expenses=[],
            recent_transactions=[],
            anomalies_count=0,
            budget_progress=budget_progress,
            budget_month=datetime.date.today().strftime("%b %Y"),
            has_budgets=has_budgets,
            range_months=months,
        )

    tx_dicts = [
        {
            "id": t.id,
            "date": t.date,
            "type": t.type,
            "category": t.category,
            "amount": t.amount,
            "is_anomaly": bool(t.is_anomaly),
        }
        for t in transactions
    ]
    df = pd.DataFrame(tx_dicts)
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce").fillna(0)
    df["date_dt"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date_dt"])

    if df.empty:
        empty_kpi = KPIMetric(value=0.0, change_percentage=None, trend="flat")
        return DashboardOverview(
            total_revenue=0.0,
            total_expenses=0.0,
            net_profit=0.0,
            cash_flow=0.0,
            budget_utilization=0.0,
            health_score=100.0,
            revenue_kpi=empty_kpi,
            expense_kpi=empty_kpi,
            profit_kpi=empty_kpi,
            cashflow_kpi=empty_kpi,
            monthly_trends=[],
            category_expenses=[],
            recent_transactions=[],
            anomalies_count=0,
            budget_progress=_build_budget_progress(budgets, {}),
            budget_month=datetime.date.today().strftime("%b %Y"),
            has_budgets=has_budgets,
            range_months=months,
        )

    latest_dt = df["date_dt"].max()
    anchor_period = latest_dt.to_period("M")
    start_dt = None
    if months is not None:
        start_dt = (anchor_period - (months - 1)).start_time
        filtered = df[df["date_dt"] >= start_dt].copy()
        if filtered.empty:
            filtered = df.copy()
    else:
        filtered = df.copy()

    total_revenue = float(filtered.loc[filtered["type"] == "income", "amount"].sum())
    total_expenses = float(filtered.loc[filtered["type"] == "expense", "amount"].sum())
    net_profit = total_revenue - total_expenses
    cash_flow = net_profit

    # Monthly trends within the selected window
    filtered["month"] = filtered["date_dt"].dt.strftime("%b %Y")
    filtered["period_sort"] = filtered["date_dt"].dt.to_period("M")
    monthly_grp = (
        filtered.groupby(["period_sort", "month", "type"])["amount"]
        .sum()
        .unstack(fill_value=0)
        .reset_index()
    )
    if "income" not in monthly_grp.columns:
        monthly_grp["income"] = 0.0
    if "expense" not in monthly_grp.columns:
        monthly_grp["expense"] = 0.0
    monthly_grp["profit"] = monthly_grp["income"] - monthly_grp["expense"]
    monthly_grp = monthly_grp.sort_values("period_sort")

    monthly_trends = []
    for _, row in monthly_grp.iterrows():
        monthly_trends.append({
            "month": str(row["month"]),
            "revenue": round(float(row["income"]), 2),
            "expense": round(float(row["expense"]), 2),
            "profit": round(float(row["profit"]), 2),
        })

    # Real month-over-month KPI changes (None when no prior month exists)
    rev_change = exp_change = prof_change = None
    if len(monthly_trends) >= 2:
        last_m = monthly_trends[-1]
        prev_m = monthly_trends[-2]
        rev_change = _pct_change(last_m["revenue"], prev_m["revenue"])
        exp_change = _pct_change(last_m["expense"], prev_m["expense"])
        prof_change = _pct_change(last_m["profit"], prev_m["profit"])

    revenue_kpi = _kpi(total_revenue, rev_change)
    expense_kpi = _kpi(total_expenses, exp_change)
    profit_kpi = _kpi(net_profit, prof_change)
    cashflow_kpi = _kpi(cash_flow, prof_change)

    # Category expense distribution (selected window)
    expenses_df = filtered[filtered["type"] == "expense"]
    category_expenses = []
    if not expenses_df.empty and total_expenses > 0:
        cat_sums = expenses_df.groupby("category")["amount"].sum().reset_index()
        for _, row in cat_sums.iterrows():
            amt = float(row["amount"])
            category_expenses.append({
                "category": row["category"],
                "amount": round(amt, 2),
                "percentage": round(amt / total_expenses * 100, 1),
            })
        category_expenses.sort(key=lambda x: x["amount"], reverse=True)

    # Budget progress for the latest month in the selected window
    anchor_df = filtered[
        (filtered["type"] == "expense")
        & (filtered["date_dt"].dt.to_period("M") == anchor_period)
    ]
    month_expenses = anchor_df.groupby("category")["amount"].sum().to_dict()
    budget_progress = _build_budget_progress(budgets, month_expenses)
    if budget_progress:
        total_monthly_limit = sum(p["monthly_limit"] for p in budget_progress)
        budgeted_spent = sum(p["spent"] for p in budget_progress)
        budget_utilization = (
            budgeted_spent / total_monthly_limit if total_monthly_limit > 0 else 0.0
        )
    else:
        budget_utilization = 0.0

    anomalies_count = int(filtered["is_anomaly"].fillna(False).sum())

    health_res = financial_advisor.calculate_health_score(
        total_revenue=total_revenue,
        total_expenses=total_expenses,
        budget_utilization=budget_utilization,
        anomalies_count=anomalies_count,
        transactions_count=len(filtered),
    )

    # Recent transactions within selected window (latest 8)
    if start_dt is not None:
        recent_source = [
            t for t in transactions
            if pd.notna(pd.to_datetime(t.date, errors="coerce"))
            and pd.to_datetime(t.date) >= start_dt
        ]
    else:
        recent_source = transactions
    recent_txs = [TransactionOut.model_validate(t) for t in recent_source[:8]]

    return DashboardOverview(
        total_revenue=round(total_revenue, 2),
        total_expenses=round(total_expenses, 2),
        net_profit=round(net_profit, 2),
        cash_flow=round(cash_flow, 2),
        budget_utilization=round(budget_utilization, 2),
        health_score=health_res["score"],
        revenue_kpi=revenue_kpi,
        expense_kpi=expense_kpi,
        profit_kpi=profit_kpi,
        cashflow_kpi=cashflow_kpi,
        monthly_trends=monthly_trends,
        category_expenses=category_expenses,
        recent_transactions=recent_txs,
        anomalies_count=anomalies_count,
        budget_progress=budget_progress,
        budget_month=anchor_period.strftime("%b %Y"),
        has_budgets=has_budgets,
        range_months=months,
    )
