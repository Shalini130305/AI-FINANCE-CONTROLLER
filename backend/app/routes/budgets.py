import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database import User, Budget, Transaction
from app.models.schemas import BudgetCreate, BudgetOut
from app.routes.auth import get_current_user

router = APIRouter(prefix="/api/budgets", tags=["Budgets"])


@router.get("", response_model=List[BudgetOut])
def get_budgets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()
    
    # Calculate actual spending per category for current month or overall
    now = datetime.date.today()
    current_month_prefix = f"{now.year}-{now.month:02d}"

    # Get all expense transactions
    expenses = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == "expense"
    ).all()

    # Sum spending per category
    cat_spending = {}
    for tx in expenses:
        cat = tx.category
        cat_spending[cat] = cat_spending.get(cat, 0.0) + tx.amount

    result = []
    for b in budgets:
        spent = round(cat_spending.get(b.category, 0.0), 2)
        remaining = round(b.amount - spent, 2)
        pct = round((spent / b.amount * 100), 1) if b.amount > 0 else 0.0
        
        status_str = "on_track"
        if pct >= 100:
            status_str = "over_budget"
        elif pct >= 80:
            status_str = "warning"

        result.append(
            BudgetOut(
                id=b.id,
                user_id=b.user_id,
                category=b.category,
                amount=b.amount,
                period=b.period,
                spent=spent,
                remaining=remaining,
                percentage_used=pct,
                status=status_str,
                created_at=b.created_at
            )
        )
    return result


@router.post("", response_model=BudgetOut, status_code=status.HTTP_201_CREATED)
def create_or_update_budget(
    b_in: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category == b_in.category
    ).first()

    if existing:
        existing.amount = b_in.amount
        existing.period = b_in.period
        db.commit()
        db.refresh(existing)
        target = existing
    else:
        target = Budget(
            user_id=current_user.id,
            category=b_in.category,
            amount=b_in.amount,
            period=b_in.period
        )
        db.add(target)
        db.commit()
        db.refresh(target)

    # Calculate metrics
    expenses = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == "expense",
        Transaction.category == target.category
    ).all()
    spent = sum(t.amount for t in expenses)
    remaining = target.amount - spent
    pct = round((spent / target.amount * 100), 1) if target.amount > 0 else 0.0

    status_str = "on_track"
    if pct >= 100:
        status_str = "over_budget"
    elif pct >= 80:
        status_str = "warning"

    return BudgetOut(
        id=target.id,
        user_id=target.user_id,
        category=target.category,
        amount=target.amount,
        period=target.period,
        spent=round(spent, 2),
        remaining=round(remaining, 2),
        percentage_used=pct,
        status=status_str,
        created_at=target.created_at
    )


@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    b = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == current_user.id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Budget not found")
    db.delete(b)
    db.commit()
    return None
