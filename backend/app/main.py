import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.session import engine, Base
from app.routes import auth, transactions, budgets, dashboard, reports, insights, ai

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Finance Controller API",
    description="Full-stack AI Finance Dashboard API for revenue, expense tracking, budget management, anomaly detection, and ML forecasting.",
    version="1.0.0"
)

# Configure trusted frontend origins via CORS_ORIGINS (comma-separated).
# Local development defaults are intentionally limited to Vite localhost origins.
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# Include routers
app.include_router(auth.router)
app.include_router(transactions.router)
app.include_router(budgets.router)
app.include_router(dashboard.router)
app.include_router(reports.router)
app.include_router(insights.router)
app.include_router(ai.router)


@app.get("/")
def root():
    return {
        "status": "online",
        "app": "AI Finance Controller API",
        "version": "1.0.0",
        "docs_url": "/docs"
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
