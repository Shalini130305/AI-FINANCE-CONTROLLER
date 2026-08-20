import pandas as pd
import numpy as np
from typing import List, Dict, Any


class FinancialAdvisor:
    """
    AI Financial Intelligence Engine:
    1. Financial Health Score (0-100)
    2. Executive Monthly Summary Generator
    3. Conversational AI Assistant Query Engine
    """

    def calculate_health_score(
        self,
        total_revenue: float,
        total_expenses: float,
        budget_utilization: float,
        anomalies_count: int,
        transactions_count: int
    ) -> Dict[str, Any]:
        """
        Calculates a composite financial health score from 0 to 100.
        """
        # 1. Profit Margin Score (Weight 35%)
        profit = total_revenue - total_expenses
        profit_margin = (profit / total_revenue) if total_revenue > 0 else 0
        if profit_margin >= 0.25:
            profit_score = 100
        elif profit_margin >= 0.15:
            profit_score = 85
        elif profit_margin >= 0.05:
            profit_score = 70
        elif profit_margin >= 0:
            profit_score = 55
        else:
            profit_score = max(20, 50 + int(profit_margin * 100))

        # 2. Budget Adherence Score (Weight 35%)
        if budget_utilization <= 0.85:
            budget_score = 100
        elif budget_utilization <= 1.0:
            budget_score = 80
        elif budget_utilization <= 1.15:
            budget_score = 60
        else:
            budget_score = 40

        # 3. Anomaly Ratio Score (Weight 30%)
        anomaly_ratio = (anomalies_count / transactions_count) if transactions_count > 0 else 0
        if anomaly_ratio == 0:
            anomaly_score = 100
        elif anomaly_ratio < 0.05:
            anomaly_score = 85
        elif anomaly_ratio < 0.10:
            anomaly_score = 70
        else:
            anomaly_score = 50

        composite_score = round(
            (profit_score * 0.35) + (budget_score * 0.35) + (anomaly_score * 0.30), 1
        )

        if composite_score >= 85:
            grade = "Excellent"
            summary = "Financial position is robust with strong profit margins and disciplined budget control."
        elif composite_score >= 70:
            grade = "Good"
            summary = "Healthy financial state with slight room to optimize high-expense categories."
        elif composite_score >= 55:
            grade = "Fair"
            summary = "Moderate financial performance. Watch for budget overruns and unexpected spending spikes."
        else:
            grade = "Needs Attention"
            summary = "Financial stress detected due to thin margins, heavy expenses, or budget overruns."

        return {
            "score": composite_score,
            "grade": grade,
            "summary": summary,
            "breakdown": {
                "profit_margin_score": profit_score,
                "budget_adherence_score": budget_score,
                "anomaly_resilience_score": anomaly_score,
                "profit_margin_pct": round(profit_margin * 100, 1),
                "budget_utilization_pct": round(budget_utilization * 100, 1)
            }
        }

    def generate_executive_summary(
        self,
        transactions: List[Dict[str, Any]],
        budgets: List[Dict[str, Any]],
        anomalies: List[Dict[str, Any]]
    ) -> str:
        """
        Generates a natural language financial summary.
        """
        if not transactions:
            return "No financial data available to generate executive summary."

        df = pd.DataFrame(transactions)
        total_income = df[df['type'] == 'income']['amount'].sum()
        total_expense = df[df['type'] == 'expense']['amount'].sum()
        net_profit = total_income - total_expense
        margin = (net_profit / total_income * 100) if total_income > 0 else 0

        # High category expense
        expenses_df = df[df['type'] == 'expense']
        top_category = "N/A"
        top_cat_amount = 0.0
        if not expenses_df.empty:
            cat_totals = expenses_df.groupby('category')['amount'].sum().sort_values(ascending=False)
            top_category = cat_totals.index[0]
            top_cat_amount = cat_totals.iloc[0]

        summary = (
            f"Financial Executive Summary:\n\n"
            f"Over the recorded period, your business generated total revenue of ${total_income:,.2f} "
            f"against total operating expenses of ${total_expense:,.2f}, resulting in a net profit of ${net_profit:,.2f} "
            f"(Profit Margin: {margin:.1f}%).\n\n"
            f"The largest cost driver was '{top_category}' accounting for ${top_cat_amount:,.2f} of total spending. "
        )

        if anomalies:
            summary += f"\n\nAI Anomaly Detection identified {len(anomalies)} suspicious spending event(s) that require review."
        else:
            summary += "\n\nNo major financial anomalies or suspicious transactions were detected."

        return summary

    def answer_user_query(
        self,
        question: str,
        transactions: List[Dict[str, Any]],
        budgets: List[Dict[str, Any]],
        anomalies: List[Dict[str, Any]],
        forecast_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Answers user questions using exact database context.
        """
        q_lower = question.lower().strip()

        df = pd.DataFrame(transactions) if transactions else pd.DataFrame()
        
        income_total = df[df['type'] == 'income']['amount'].sum() if not df.empty and 'type' in df else 0.0
        expense_total = df[df['type'] == 'expense']['amount'].sum() if not df.empty and 'type' in df else 0.0
        net_profit = income_total - expense_total

        # Categorical breakdown
        cat_breakdown = {}
        top_cat = "N/A"
        top_cat_amt = 0.0
        if not df.empty and 'type' in df:
            exp_df = df[df['type'] == 'expense']
            if not exp_df.empty:
                cat_totals = exp_df.groupby('category')['amount'].sum().sort_values(ascending=False)
                top_cat = cat_totals.index[0]
                top_cat_amt = float(cat_totals.iloc[0])
                cat_breakdown = cat_totals.to_dict()

        # Intent Recognition
        if "how much" in q_lower and ("spend" in q_lower or "expense" in q_lower):
            answer = (
                f"Your total expenses recorded stand at **${expense_total:,.2f}**. "
                f"The highest spending category is **{top_cat}** at **${top_cat_amt:,.2f}**, followed by other operational expenses."
            )
            suggested = ["Which category has the highest expenses?", "How can I reduce my expenses?", "Predict my expenses for next month."]
            return {"answer": answer, "data_context": {"total_expense": expense_total, "top_category": top_cat}, "suggested_actions": suggested}

        elif "highest" in q_lower or "largest" in q_lower or "top category" in q_lower:
            answer = (
                f"Your highest expense category is **{top_cat}**, totaling **${top_cat_amt:,.2f}** "
                f"({round((top_cat_amt/expense_total*100), 1) if expense_total > 0 else 0}% of all expenses)."
            )
            suggested = ["Why did my expenses increase this month?", "How can I reduce my expenses?", "Show budget vs actual spending."]
            return {"answer": answer, "data_context": {"category": top_cat, "amount": top_cat_amt}, "suggested_actions": suggested}

        elif "why" in q_lower and ("increase" in q_lower or "spike" in q_lower or "high" in q_lower):
            anomaly_notes = []
            if anomalies:
                for a in anomalies[:2]:
                    anomaly_notes.append(f"• {a.get('category')}: ${a.get('amount', 0):,.2f} - {a.get('anomaly_reason') or a.get('description')}")
                notes_str = "\n".join(anomaly_notes)
                answer = (
                    f"Expenses surged primarily due to major category costs in **{top_cat}** and unusual transactions identified by AI:\n\n"
                    f"{notes_str}\n\nReviewing or re-negotiating these subscriptions/infrastructure items will immediately stabilize expenses."
                )
            else:
                answer = (
                    f"Expenses increased mainly due to regular growth in **{top_cat}** (${top_cat_amt:,.2f}) and payroll requirements. "
                    f"No single isolated anomaly broke baseline thresholds."
                )
            suggested = ["How can I reduce my expenses?", "Predict my expenses for next month.", "Give me a summary of my financial performance."]
            return {"answer": answer, "data_context": {"anomalies_count": len(anomalies)}, "suggested_actions": suggested}

        elif "reduce" in q_lower or "cut" in q_lower or "save" in q_lower:
            answer = (
                f"Here are 3 AI-recommended cost-saving actions:\n\n"
                f"1. **Optimize {top_cat}**: Spending in {top_cat} is ${top_cat_amt:,.2f}. Audit unused cloud instances or SaaS licenses.\n"
                f"2. **Eliminate Anomaly Spikes**: Auditing isolated unoptimized queries or hardware buys can save up to 15-20% monthly.\n"
                f"3. **Enforce Category Spending Limits**: Set strict budget caps on software and marketing categories to prevent automatic overruns."
            )
            suggested = ["Set category spending limits", "Predict my expenses for next month", "Show financial summary"]
            return {"answer": answer, "data_context": {"savings_potential_est": round(top_cat_amt * 0.15, 2)}, "suggested_actions": suggested}

        elif "predict" in q_lower or "forecast" in q_lower or "next month" in q_lower:
            pred_exp = forecast_data.get('predicted_expenses', [0])[0] if forecast_data.get('predicted_expenses') else 0
            months = forecast_data.get('forecast_months', ['Next Month'])
            next_m = months[0] if months else "Next Month"
            answer = (
                f"Based on your historical spending velocity, AI models predict your total expenses for **{next_m}** will be approximately **${pred_exp:,.2f}** "
                f"(Model Confidence: {int(forecast_data.get('confidence_score', 0.85)*100)}%)."
            )
            suggested = ["Why are expenses predicted at this amount?", "How can I reduce my expenses?", "View financial reports."]
            return {"answer": answer, "data_context": {"forecast_month": next_m, "predicted_expense": pred_exp}, "suggested_actions": suggested}

        elif "summary" in q_lower or "performance" in q_lower or "overview" in q_lower:
            summary_text = self.generate_executive_summary(transactions, budgets, anomalies)
            suggested = ["How much did I spend this month?", "Which category has the highest expenses?", "Predict my expenses for next month."]
            return {"answer": summary_text, "data_context": {"net_profit": net_profit}, "suggested_actions": suggested}

        else:
            # General fallback response using financial numbers
            answer = (
                f"Here is your financial status overview:\n"
                f"• Total Revenue: **${income_total:,.2f}**\n"
                f"• Total Expenses: **${expense_total:,.2f}**\n"
                f"• Net Profit: **${net_profit:,.2f}**\n"
                f"• Top Expense Category: **{top_cat}** (${top_cat_amt:,.2f})\n\n"
                f"Feel free to ask specific questions about your budgets, anomalies, or predictions!"
            )
            suggested = [
                "How much did I spend this month?",
                "Which category has the highest expenses?",
                "Why did my expenses increase this month?",
                "How can I reduce my expenses?",
                "Predict my expenses for next month.",
                "Give me a summary of my financial performance."
            ]
            return {"answer": answer, "data_context": {"revenue": income_total, "expense": expense_total}, "suggested_actions": suggested}


financial_advisor = FinancialAdvisor()
