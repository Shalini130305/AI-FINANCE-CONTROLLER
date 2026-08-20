import numpy as np
import pandas as pd
from typing import List, Dict, Tuple
from sklearn.ensemble import IsolationForest


class AnomalyDetector:
    """
    AI Anomaly Detection Engine using Scikit-Learn IsolationForest
    and category-wise Z-score statistical bounds.
    """

    def __init__(self, contamination: float = 0.08):
        self.contamination = contamination

    def detect_anomalies(self, transactions: List[Dict]) -> List[Dict]:
        """
        Processes a list of transaction dicts and attaches anomaly detection tags.
        """
        if not transactions or len(transactions) < 4:
            return self._heuristic_detection(transactions)

        df = pd.DataFrame(transactions)
        
        # Ensure correct types
        df['amount'] = pd.to_numeric(df['amount'], errors='coerce').fillna(0)
        df['is_anomaly'] = False
        df['anomaly_score'] = 0.0
        df['anomaly_reason'] = ""

        # Filter expenses for anomaly evaluation
        expense_mask = df['type'] == 'expense'
        expenses_df = df[expense_mask].copy()

        if len(expenses_df) >= 4:
            # 1. IsolationForest on logarithmic expense amount
            amounts = expenses_df['amount'].values.reshape(-1, 1)
            log_amounts = np.log1p(amounts)
            
            clf = IsolationForest(
                contamination=min(self.contamination, 0.15),
                random_state=42,
                n_estimators=100
            )
            
            clf.fit(log_amounts)
            preds = clf.predict(log_amounts)  # -1 for anomaly, 1 for normal

            # 2. Category-wise statistics computed with pure Python dicts
            cat_stats_map = {}
            for cat, group in expenses_df.groupby('category'):
                cat_amounts = group['amount'].values
                if len(cat_amounts) >= 1:
                    mean_val = float(np.mean(cat_amounts))
                    std_val = float(np.std(cat_amounts, ddof=1)) if len(cat_amounts) > 1 else 0.0
                    cat_stats_map[cat] = {
                        'mean': mean_val,
                        'std': std_val,
                        'count': len(cat_amounts)
                    }

            for idx, row in expenses_df.iterrows():
                cat = str(row['category'])
                amt = float(row['amount'])
                desc = str(row.get('description', ''))
                
                info = cat_stats_map.get(cat, {})
                mean_val = info.get('mean', 0.0)
                std_val = info.get('std', 0.0)
                count_val = info.get('count', 0)

                z_score = 0.0
                if std_val > 0 and count_val >= 2:
                    z_score = (amt - mean_val) / std_val

                # Anomaly condition: IsolationForest flagged (-1) AND (z_score > 1.8 OR keyword flag OR high amount)
                is_iso_anomaly = (preds[expenses_df.index.get_loc(idx)] == -1)
                is_z_anomaly = z_score >= 1.8
                is_keyword_anomaly = "UNUSUAL" in desc.upper() or "SURGE" in desc.upper() or "SPIKE" in desc.upper()

                if (is_iso_anomaly and is_z_anomaly) or is_keyword_anomaly or (amt > 4000 and z_score > 1.2):
                    df.at[idx, 'is_anomaly'] = True
                    df.at[idx, 'anomaly_score'] = round(float(max(z_score / 3.0, 0.75)), 2)
                    
                    if mean_val > 0:
                        pct_above = round(((amt - mean_val) / mean_val) * 100)
                        df.at[idx, 'anomaly_reason'] = (
                            f"Spending of ${amt:,.2f} in '{cat}' is {pct_above}% above category average (${mean_val:,.2f})."
                        )
                    else:
                        df.at[idx, 'anomaly_reason'] = f"Unusually high transaction amount of ${amt:,.2f} in '{cat}'."

        return df.to_dict('records')

    def _heuristic_detection(self, transactions: List[Dict]) -> List[Dict]:
        for t in transactions:
            t['is_anomaly'] = False
            t['anomaly_score'] = 0.0
            t['anomaly_reason'] = ""
            if t.get('type') == 'expense' and t.get('amount', 0) > 4000:
                t['is_anomaly'] = True
                t['anomaly_score'] = 0.8
                t['anomaly_reason'] = f"High value expense of ${t['amount']:,.2f} detected."
        return transactions


anomaly_detector = AnomalyDetector()
