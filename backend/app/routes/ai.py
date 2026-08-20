from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database import User, Transaction, Budget
from app.models.schemas import ChatQuery, ChatResponse
from app.routes.auth import get_current_user
from app.ai.anomaly_detector import anomaly_detector
from app.ai.forecaster import financial_forecaster
from app.ai.financial_advisor import financial_advisor

router = APIRouter(prefix="/api/ai", tags=["AI Copilot & Deep Analysis"])


@router.post("/analyze")
def trigger_deep_analysis(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    txs = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()

    tx_dicts = [
        {
            "id": t.id,
            "date": t.date,
            "type": t.type,
            "category": t.category,
            "amount": t.amount,
            "payment_method": t.payment_method,
            "description": t.description or ""
        }
        for t in txs
    ]

    processed = anomaly_detector.detect_anomalies(tx_dicts)

    # Save findings to DB
    for item in processed:
        t_id = item['id']
        t_obj = db.query(Transaction).filter(Transaction.id == t_id).first()
        if t_obj:
            t_obj.is_anomaly = item.get('is_anomaly', False)
            t_obj.anomaly_score = item.get('anomaly_score', 0.0)
            t_obj.anomaly_reason = item.get('anomaly_reason', '')

    db.commit()

    anomalies_count = sum(1 for item in processed if item.get('is_anomaly'))
    forecast_res = financial_forecaster.forecast(processed, months_ahead=3)

    return {
        "status": "success",
        "message": f"AI Deep Analysis completed across {len(processed)} transactions.",
        "anomalies_detected": anomalies_count,
        "forecast_summary": forecast_res
    }


@router.post("/chat", response_model=ChatResponse)
def ai_chat_assistant(
    chat_in: ChatQuery,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    txs = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()

    tx_dicts = [
        {
            "id": t.id,
            "date": t.date,
            "type": t.type,
            "category": t.category,
            "amount": t.amount,
            "payment_method": t.payment_method,
            "description": t.description or ""
        }
        for t in txs
    ]

    processed = anomaly_detector.detect_anomalies(tx_dicts)
    anomalies = [t for t in processed if t.get('is_anomaly')]
    forecast_res = financial_forecaster.forecast(processed, months_ahead=3)

    res = financial_advisor.answer_user_query(
        question=chat_in.question,
        transactions=processed,
        budgets=[{"category": b.category, "amount": b.amount} for b in budgets],
        anomalies=anomalies,
        forecast_data=forecast_res
    )

    return ChatResponse(
        answer=res["answer"],
        data_context=res.get("data_context"),
        suggested_actions=res.get("suggested_actions")
    )
