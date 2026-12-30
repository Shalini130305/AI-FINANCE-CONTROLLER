from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any, Dict
from datetime import datetime


# User Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    full_name: Optional[str] = Field(default=None, max_length=100)
    company_name: Optional[str] = Field(default=None, max_length=120)
    currency: Optional[str] = "USD"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    company_name: Optional[str]
    currency: str
    created_at: datetime

    class Config:
        from_attributes = True


# Transaction Schemas
class TransactionBase(BaseModel):
    date: str
    type: str  # 'income' or 'expense'
    category: str
    amount: float
    payment_method: str
    description: Optional[str] = ""


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    date: Optional[str] = None
    type: Optional[str] = None
    category: Optional[str] = None
    amount: Optional[float] = None
    payment_method: Optional[str] = None
    description: Optional[str] = None


class TransactionOut(TransactionBase):
    id: int
    user_id: int
    is_anomaly: bool
    anomaly_score: float
    anomaly_reason: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# Budget Schemas
class BudgetBase(BaseModel):
    category: str
    amount: float
    period: str = "monthly"


class BudgetCreate(BudgetBase):
    pass


class BudgetOut(BudgetBase):
    id: int
    user_id: int
    spent: float = 0.0
    remaining: float = 0.0
    percentage_used: float = 0.0
    status: str = "on_track"  # 'on_track', 'warning', 'over_budget'
    created_at: datetime

    class Config:
        from_attributes = True


# AI Insight Schemas
class InsightOut(BaseModel):
    id: int
    type: str
    title: str
    description: str
    what_happened: Optional[str]
    why_it_matters: Optional[str]
    recommended_action: Optional[str]
    severity: str
    created_at: datetime

    class Config:
        from_attributes = True


# Dashboard Schemas
class KPIMetric(BaseModel):
    value: float
    change_percentage: Optional[float] = None
    trend: str = "flat"  # 'up', 'down' or 'flat'


class DashboardOverview(BaseModel):
    total_revenue: float
    total_expenses: float
    net_profit: float
    cash_flow: float
    budget_utilization: float
    health_score: float
    revenue_kpi: KPIMetric
    expense_kpi: KPIMetric
    profit_kpi: KPIMetric
    cashflow_kpi: Optional[KPIMetric] = None
    monthly_trends: List[Dict[str, Any]]
    category_expenses: List[Dict[str, Any]]
    recent_transactions: List[TransactionOut]
    anomalies_count: int
    budget_progress: List[Dict[str, Any]] = []
    budget_month: Optional[str] = None
    has_budgets: bool = False
    range_months: Optional[int] = None


# AI Chat Schemas
class ChatQuery(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str
    data_context: Optional[Dict[str, Any]] = None
    suggested_actions: Optional[List[str]] = None
