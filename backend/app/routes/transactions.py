import io
import csv
import os
import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database import User, Transaction
from app.models.schemas import TransactionCreate, TransactionUpdate, TransactionOut
from app.routes.auth import get_current_user
from app.ai.anomaly_detector import anomaly_detector

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])


def reevaluate_user_anomalies(db: Session, user_id: int):
    """
    Runs anomaly detector across all user transactions and updates database.
    """
    txs = db.query(Transaction).filter(Transaction.user_id == user_id).all()
    if not txs:
        return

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
    proc_map = {item['id']: item for item in processed}

    for t in txs:
        item = proc_map.get(t.id)
        if item:
            t.is_anomaly = item.get('is_anomaly', False)
            t.anomaly_score = item.get('anomaly_score', 0.0)
            t.anomaly_reason = item.get('anomaly_reason', '')
    db.commit()


@router.get("", response_model=List[TransactionOut])
def get_transactions(
    category: Optional[str] = None,
    type: Optional[str] = None,
    payment_method: Optional[str] = None,
    search: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    anomalies_only: Optional[bool] = False,
    sort_by: str = "date",
    order: str = "desc",
    skip: int = 0,
    limit: int = 200,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)

    if category and category.lower() != "all":
        query = query.filter(Transaction.category == category)
    if type and type.lower() != "all":
        query = query.filter(Transaction.type == type)
    if payment_method and payment_method.lower() != "all":
        query = query.filter(Transaction.payment_method == payment_method)
    if anomalies_only:
        query = query.filter(Transaction.is_anomaly == True)
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)
    if search:
        s_pattern = f"%{search}%"
        query = query.filter(
            (Transaction.description.ilike(s_pattern)) |
            (Transaction.category.ilike(s_pattern)) |
            (Transaction.payment_method.ilike(s_pattern))
        )

    # Sorting
    if sort_by == "amount":
        query = query.order_by(Transaction.amount.desc() if order == "desc" else Transaction.amount.asc())
    else:  # default date
        query = query.order_by(Transaction.date.desc() if order == "desc" else Transaction.date.asc())

    return query.offset(skip).limit(limit).all()


@router.post("", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    tx_in: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = Transaction(
        user_id=current_user.id,
        date=tx_in.date,
        type=tx_in.type.lower(),
        category=tx_in.category,
        amount=tx_in.amount,
        payment_method=tx_in.payment_method,
        description=tx_in.description or ""
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)

    reevaluate_user_anomalies(db, current_user.id)
    db.refresh(tx)
    return tx


@router.put("/{tx_id}", response_model=TransactionOut)
def update_transaction(
    tx_id: int,
    tx_in: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id, Transaction.user_id == current_user.id).first()
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    update_data = tx_in.dict(exclude_unset=True)
    for key, val in update_data.items():
        if val is not None:
            setattr(tx, key, val)

    db.commit()
    db.refresh(tx)

    reevaluate_user_anomalies(db, current_user.id)
    db.refresh(tx)
    return tx


@router.delete("/{tx_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    tx_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id, Transaction.user_id == current_user.id).first()
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    db.delete(tx)
    db.commit()
    reevaluate_user_anomalies(db, current_user.id)
    return None


@router.post("/import-csv")
def import_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    content = file.file.read().decode('utf-8')
    reader = csv.DictReader(io.StringIO(content))
    
    imported_count = 0
    for row in reader:
        try:
            date_val = row.get('date') or datetime.date.today().isoformat()
            type_val = (row.get('type') or 'expense').lower()
            category_val = row.get('category') or 'General'
            amount_val = float(row.get('amount') or 0.0)
            pay_val = row.get('payment_method') or 'Credit Card'
            desc_val = row.get('description') or ''

            tx = Transaction(
                user_id=current_user.id,
                date=date_val,
                type=type_val,
                category=category_val,
                amount=amount_val,
                payment_method=pay_val,
                description=desc_val
            )
            db.add(tx)
            imported_count += 1
        except Exception:
            continue

    db.commit()
    reevaluate_user_anomalies(db, current_user.id)
    return {"message": f"Successfully imported {imported_count} transactions", "imported_count": imported_count}


@router.post("/seed")
def seed_sample_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Seeds standard sample dataset for instant out-of-the-box demonstration.
    """
    # Clear existing
    db.query(Transaction).filter(Transaction.user_id == current_user.id).delete()
    db.commit()

    sample_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "..", "data", "sample_transactions.csv")
    if not os.path.exists(sample_path):
        sample_path = os.path.join(os.getcwd(), "data", "sample_transactions.csv")

    imported_count = 0
    if os.path.exists(sample_path):
        with open(sample_path, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                tx = Transaction(
                    user_id=current_user.id,
                    date=row['date'],
                    type=row['type'].lower(),
                    category=row['category'],
                    amount=float(row['amount']),
                    payment_method=row['payment_method'],
                    description=row['description']
                )
                db.add(tx)
                imported_count += 1
        db.commit()
        reevaluate_user_anomalies(db, current_user.id)

    return {"message": f"Seeded {imported_count} sample transactions successfully", "count": imported_count}
