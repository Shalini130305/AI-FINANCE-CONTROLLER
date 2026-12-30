# AI Finance Controller 🚀

An intelligent, full-stack financial management & analytics web application built for businesses to track revenue, expenses, budgets, cash flow, and identify financial anomalies using machine learning.

## 🌐 Live Application

- [**▶ Open AI Finance Controller (Live)**](https://frontend-murex-psi-37.vercel.app)
- [Live Backend API](https://ai-finance-controller-api-rfb4.onrender.com)
- [Interactive API Documentation](https://ai-finance-controller-api-rfb4.onrender.com/docs)
- [Backend Health Check](https://ai-finance-controller-api-rfb4.onrender.com/api/health)

> Hosted with the frontend on Vercel and the API on Render. The free Render instance sleeps after inactivity, so the first request may take up to ~50 seconds to wake up. Register a fresh account to get started.

## 💻 Run the App Locally

<details>
<summary><strong>▶ Open AI Finance Controller (localhost:5173)</strong></summary>

[**Open AI Finance Controller**](http://localhost:5173)

> This opens the app on your own Mac only. It does not start the servers automatically. Start both the backend and frontend using the commands below, then click the link.

</details>

**Local service links**
- [Frontend application](http://localhost:5173)
- [Backend API](http://localhost:8000)
- [Interactive API documentation](http://localhost:8000/docs)
- [Backend health check](http://localhost:8000/api/health)

> Keep both Terminal windows running while using the application. These localhost links are not public deployment links and will not work for other people on their devices.

![AI Finance Controller Overview](https://img.shields.io/badge/Status-Production--Ready-emerald) ![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20FastAPI%20%7C%20Scikit--Learn%20%7C%20Tailwind-indigo)

---

## 🌟 Key Features

### 1. Executive Dashboard
- Real-time **Total Revenue**, **Total Expenses**, **Net Profit**, and **Operating Cash Flow** metrics with true month-over-month changes.
- **Date range filter** (last 3 / 6 / 12 months or all time) that updates KPIs, charts, budgets, and recent transactions together.
- Interactive **Revenue vs Expense trends** with a profit line, plus a **Category Distribution** donut chart with percentage labels.
- **Budget Progress** card comparing this month's spending against monthly limits with over-budget warnings.
- Composite **Financial Health Score (0-100)** evaluating profit margins, budget adherence, and anomaly ratios.
- Urgent **AI Anomaly Alert Banners**, Recent Transactions table, loading skeletons, empty states, and mobile navigation.

### 2. Transaction Management
- Comprehensive search, category filtering, transaction type filtering, sorting, and pagination.
- Full CRUD capabilities (Add, Edit, Delete transactions).
- Drag-and-drop **CSV File Import** with auto-categorization and instant ML anomaly re-evaluation.
- Export transactions to standard CSV format.

### 3. AI Financial Intelligence & Machine Learning
- **Anomaly Detection**: Scikit-Learn `IsolationForest` combined with Z-Score statistical analysis per category to highlight unoptimized spikes or suspicious expenses.
- **Time-Series Forecasting**: Ridge/Linear regression predictive model for 3-month expense, revenue, and cash flow projections.
- **Executive Monthly Summary**: Natural language financial summary generator.
- **Cost-Saving Recommendations**: Actionable items highlighting high-growth categories and vendor consolidation savings.

### 4. Budget Management
- Category spending limits (Monthly / Yearly).
- Real-time visual progress bars with remaining budget metrics.
- Status indicators (**On Track**, **Warning >= 80%**, **Over Budget >= 100%**).
- Automated budget overrun alert notifications.

### 5. Financial Reports Engine
Generate exportable & print-ready statements:
- **Profit & Loss (P&L) Statement**
- **Expense Breakdown Report**
- **Revenue Analysis Report**
- **Cash Flow Statement**
- **Budget vs Actual Variance Report**
Filterable by start date, end date, and category.

### 6. Conversational AI Finance Copilot
Interactive conversational assistant answering natural language questions using live database records:
- *"How much did I spend this month?"*
- *"Which category has the highest expenses?"*
- *"Why did my expenses increase this month?"*
- *"How can I reduce my expenses?"*
- *"Predict my expenses for next month."*
- *"Give me a summary of my financial performance."*

### 7. Modern Fintech UI/UX
- Light and Dark theme toggle with local storage persistence.
- Sleek glassmorphic card aesthetic with Tailwind CSS.
- One-click **Seed Sample Data** feature populating a realistic 12-month business transaction dataset.

---

## 🛠 Technology Stack

### Frontend
- **Framework**: React.js 18 (Vite)
- **Styling**: Tailwind CSS v4, Lucide Icons, Glassmorphism design tokens
- **Data Visualization**: Recharts
- **HTTP Client**: Axios with JWT interceptors

### Backend
- **Framework**: Python 3.12, FastAPI, Uvicorn
- **ORM & Database**: SQLAlchemy (SQLite by default, PostgreSQL supported via `DATABASE_URL`)
- **Authentication**: JWT Tokens (PyJWT, Passlib with bcrypt)

### AI / ML Engine
- **Scikit-Learn**: `IsolationForest` for unsupervised anomaly detection & `Ridge` Regression for time-series forecasting.
- **Pandas & NumPy**: High-performance transaction aggregation & data matrix computations.

---

## 📂 Project Structure

```
ai-finance-controller/
│
├── frontend/
│   ├── src/
│   │   ├── components/       # UI Components (KPI Cards, Modals, Banners, Layout)
│   │   ├── context/          # Auth & Theme State Providers
│   │   ├── pages/            # Dashboard, Transactions, Budgets, Insights, Reports, AI Assistant, Settings
│   │   ├── services/         # Axios API Services
│   │   ├── App.jsx           # App Routing & Provider Wrappers
│   │   └── index.css         # Tailwind & Modern Theme CSS
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── ai/               # ML Anomaly Detector, Forecaster & Financial Advisor
│   │   ├── database/         # SQLAlchemy session setup
│   │   ├── models/           # Database & Pydantic Schema models
│   │   ├── routes/           # REST API Endpoints (Auth, Transactions, Budgets, Dashboard, Reports, Insights, AI)
│   │   └── main.py           # FastAPI Entrypoint
│   ├── requirements.txt
│   └── .env
│
├── data/
│   └── sample_transactions.csv  # 12-month realistic business transaction dataset
│
└── README.md
```

---

## 🌐 Local Application Links

After starting the frontend and backend using the commands below, open the application here:

- **[Open AI Finance Controller (Frontend)](http://localhost:5173)** — main web application.
- **[Backend API](http://localhost:8000)** — FastAPI backend status.
- **[API Documentation (Swagger)](http://localhost:8000/docs)** — interactive API documentation.

> **Note:** These are local development links. They open only on the computer where the servers are running. Start the backend and frontend first; for a public link accessible to everyone, deploy the application to hosting services.

---

## 🚀 Quick Setup & Installation Guide

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm

---

### Step 1: Start Backend Server (FastAPI) — Terminal 1

From the repository root, run:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

The backend API runs at [http://localhost:8000](http://localhost:8000). Check the interactive API documentation at [http://localhost:8000/docs](http://localhost:8000/docs).

Keep this Terminal window open.

### Step 2: Start Frontend Application (Vite + React) — Terminal 2

Open a **new Terminal window**. From the repository root, run:

```bash
cd frontend
npm install
npm run dev
```

Open the application at [http://localhost:5173](http://localhost:5173).

Keep this Terminal window open too. To stop either server, press `Ctrl + C` in its Terminal.

---

## 🔑 Authentication & Testing

1. Open the local frontend at [http://localhost:5173](http://localhost:5173).
2. Create an account using the registration form, or sign in with an account you have already created.
3. After signing in, verify the dashboard, transactions, budgets, reports, insights, and AI assistant.
4. Use **Seed Sample Data** only if that option is available in the running application and you want sample transactions.

> The application must have both local servers running. Do not commit passwords, API keys, or local `.env` files to GitHub.

---

## 📡 REST API Documentation Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new business user account |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token |
| `GET` | `/api/auth/me` | Fetch active authenticated user profile |
| `GET` | `/api/dashboard` | Consolidated metrics, trends, KPIs, and recent activity |
| `GET` | `/api/transactions` | Query transactions with search, category, type, and date filters |
| `POST` | `/api/transactions` | Create new income or expense transaction |
| `PUT` | `/api/transactions/{id}` | Update existing transaction |
| `DELETE` | `/api/transactions/{id}` | Delete transaction |
| `POST` | `/api/transactions/import-csv` | Upload & process financial CSV file |
| `POST` | `/api/transactions/seed` | Seed default 12-month transaction dataset |
| `GET` | `/api/budgets` | Fetch category spending limits & remaining balances |
| `POST` | `/api/budgets` | Create or update category budget limit |
| `DELETE` | `/api/budgets/{id}` | Remove category budget limit |
| `GET` | `/api/reports` | Generate P&L, Expense, Revenue, Cash Flow, or Budget vs Actual reports |
| `GET` | `/api/insights` | ML Anomaly detection, health score, 3-month forecast, and cost savings |
| `POST` | `/api/ai/analyze` | Trigger deep AI anomaly & forecast re-evaluation |
| `POST` | `/api/ai/chat` | Conversational query interface for financial copilot |

---

## 🔮 Future Enhancements
- Integration with Plaid API for automated live bank feed sync.
- Multi-currency conversion via real-time exchange rates API.
- Role-based access control (RBAC) for finance team members & auditors.

---

## 🔗 Application Links

| Component | Local URL |
| :--- | :--- |
| **Frontend Web App** | [Open Frontend](http://localhost:5173) |
| **Backend API** | [Open Backend](http://localhost:8000) |
| **API Documentation (Swagger)** | [Open API Docs](http://localhost:8000/docs) |

> **Note:** These localhost links work only on the computer running the application. Start the backend and frontend development servers before opening them. To make the application accessible to everyone, deploy the frontend and backend and replace these with their public URLs.

---

## 📄 License
MIT License. Built for enterprise financial analytics and portfolio demonstration.
