import numpy as np
import pandas as pd
from typing import List, Dict, Any
from sklearn.linear_model import LinearRegression, Ridge


class FinancialForecaster:
    """
    ML Time-Series Forecaster for future expense, revenue, and cash flow prediction.
    """

    def forecast(self, transactions: List[Dict[str, Any]], months_ahead: int = 3) -> Dict[str, Any]:
        if not transactions:
            return {
                "forecast_months": [],
                "predicted_expenses": [],
                "predicted_revenue": [],
                "predicted_net_profit": [],
                "confidence_score": 0.0,
                "trend_direction": "stable"
            }

        df = pd.DataFrame(transactions)
        df['amount'] = pd.to_numeric(df['amount'], errors='coerce').fillna(0)
        df['date'] = pd.to_datetime(df['date'], errors='coerce')
        df = df.dropna(subset=['date'])

        if df.empty:
            return {
                "forecast_months": [],
                "predicted_expenses": [],
                "predicted_revenue": [],
                "predicted_net_profit": [],
                "confidence_score": 0.0,
                "trend_direction": "stable"
            }

        # Group by YYYY-MM
        df['year_month'] = df['date'].dt.to_period('M')
        
        monthly_summary = df.groupby(['year_month', 'type'])['amount'].sum().unstack(fill_value=0).reset_index()
        
        if 'expense' not in monthly_summary.columns:
            monthly_summary['expense'] = 0.0
        if 'income' not in monthly_summary.columns:
            monthly_summary['income'] = 0.0

        monthly_summary['year_month_str'] = monthly_summary['year_month'].astype(str)
        monthly_summary = monthly_summary.sort_values('year_month')

        num_months = len(monthly_summary)
        X = np.arange(num_months).reshape(-1, 1)

        y_exp = monthly_summary['expense'].values
        y_inc = monthly_summary['income'].values

        # Linear regression fit
        exp_model = Ridge(alpha=1.0)
        inc_model = Ridge(alpha=1.0)

        exp_model.fit(X, y_exp)
        inc_model.fit(X, y_inc)

        # Generate future month indices
        future_X = np.arange(num_months, num_months + months_ahead).reshape(-1, 1)

        pred_exp = exp_model.predict(future_X)
        pred_inc = inc_model.predict(future_X)

        # Ensure no negative predictions & round
        pred_exp = [max(round(float(val), 2), 0.0) for val in pred_exp]
        pred_inc = [max(round(float(val), 2), 0.0) for val in pred_inc]
        pred_profit = [round(inc - exp, 2) for inc, exp in zip(pred_inc, pred_exp)]

        # Future month names
        last_period = monthly_summary['year_month'].max()
        future_months = [(last_period + i).strftime('%b %Y') for i in range(1, months_ahead + 1)]

        # Determine trend direction based on slope
        exp_slope = exp_model.coef_[0]
        if exp_slope > 200:
            trend_dir = "increasing"
        elif exp_slope < -200:
            trend_dir = "decreasing"
        else:
            trend_dir = "stable"

        # Simple R-squared score or default score
        r2 = exp_model.score(X, y_exp) if num_months >= 3 else 0.8
        confidence = round(max(min(float(r2), 0.95), 0.70), 2)

        return {
            "forecast_months": future_months,
            "predicted_expenses": pred_exp,
            "predicted_revenue": pred_inc,
            "predicted_net_profit": pred_profit,
            "confidence_score": confidence,
            "trend_direction": trend_dir
        }


financial_forecaster = FinancialForecaster()
