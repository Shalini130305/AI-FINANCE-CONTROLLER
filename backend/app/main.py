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

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows Vite dev server & production frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
