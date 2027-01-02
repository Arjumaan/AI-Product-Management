# OmniAI Product Management Platform

An enterprise-grade **AI-Powered Product Management Platform** built with **Next.js 14 (App Router, TypeScript, Tailwind CSS)** and **Python FastAPI + Scikit-Learn**, styled with a tactile **White Neomorphic Design System** (**Pure White** surfaces, **Crimson Red** alerts, **Ocean Blue** accents).

---

## Live Production Deployments

- **Frontend Web App**: https://omniai-product-management.vercel.app
- **Backend API**: https://omniai-product-backend.vercel.app
- **Interactive API Docs (Swagger UI)**: https://omniai-product-backend.vercel.app/docs
- **GitHub Repository**: https://github.com/Arjumaan/AI-Product-Management

---

## Requirements Traceability Matrix (Full Specification Coverage)

| Specification Requirement | Backend Implementation | Frontend Implementation |
| --- | --- | --- |
| **User Management & Detailed Profiles** | [auth.py](backend/app/api/auth.py), [user.py](backend/app/models/user.py), [schemas/auth.py](backend/app/schemas/auth.py) (`signup`, `verify-email`, `login`, `me`, `users`, `profile`) | [login](frontend/src/app/(auth)/login/page.tsx), [signup](frontend/src/app/(auth)/signup/page.tsx), [verify](frontend/src/app/(auth)/verify/page.tsx), [settings](frontend/src/app/(dashboard)/settings/page.tsx) |
| **Strict Role-Based Access Control (RBAC)** (`product_manager`, `developer`, `marketer`, `executive`) | [deps.py](backend/app/api/deps.py) (`get_current_user` `401`, `require_role` `403`), `PUT /api/auth/users/{id}/role` | [layout.tsx](frontend/src/app/(dashboard)/layout.tsx) (route-level `403` guard), [Header.tsx](frontend/src/components/layout/Header.tsx) (locked role badge), [Sidebar.tsx](frontend/src/components/layout/Sidebar.tsx) |
| **Inbuilt AI Brain (Auto-Draft & 4-Role Task Assignment)** | [services/ai_brain.py](backend/app/services/ai_brain.py), [api/ai_brain.py](backend/app/api/ai_brain.py) (`/api/ai/bootstrap-product`, `/api/ai/my-tasks`, `/api/ai/ask`) | [ai-brain/page.tsx](frontend/src/app/(dashboard)/ai-brain/page.tsx) (AI Product Architect, Demo Scenarios, Role-Assigned Tasks, AI Copilot) |
| **Product Development Lifecycle** (`Ideation` → `Discovery` → `Development` → `Launch`) | [products.py](backend/app/api/products.py), [models/product.py](backend/app/models/product.py) | [products/page.tsx](frontend/src/app/(dashboard)/products/page.tsx) |
| **Project Management Integrations (Jira & Trello)** | [integrations.py](backend/app/api/integrations.py), [jira_client.py](backend/app/services/jira_client.py), [trello_client.py](backend/app/services/trello_client.py) | [settings/page.tsx](frontend/src/app/(dashboard)/settings/page.tsx) (Trello Cloud & Jira Cloud REST API v3 tabs) |
| **Market & Competitive Analysis + SWOT** | [market.py](backend/app/api/market.py), [models/market.py](backend/app/models/market.py) (`/api/market`, `/api/market/swot`) | [market/page.tsx](frontend/src/app/(dashboard)/market/page.tsx) |
| **Customer Feedback & NLP Sentiment Analysis** | [feedback.py](backend/app/api/feedback.py), [nlp_engine.py](backend/app/services/nlp_engine.py) (Scikit-Learn `TfidfVectorizer` + `LogisticRegression` + negation-aware lexicon & aspect classifier) | [feedback/page.tsx](frontend/src/app/(dashboard)/feedback/page.tsx) |
| **AI Feature Prioritization, Timelines & Dependencies** | [features.py](backend/app/api/features.py), [prioritizer.py](backend/app/services/prioritizer.py) (RICE, WSJF, blended AI score, `target_date`, `dependencies`) | [roadmap/page.tsx](frontend/src/app/(dashboard)/roadmap/page.tsx) (Horizons, Value vs. Effort Matrix, Sprint Kanban, Timelines & Dependencies) |
| **Sales, Predictive ML Analytics & Automated Reporting** | [analytics.py](backend/app/api/analytics.py), [ml_forecaster.py](backend/app/services/ml_forecaster.py) (OLS vs. Polynomial Ridge regression, 95% CI, churn alerts, `/api/analytics/report?format=csv\|json`) | [analytics/page.tsx](frontend/src/app/(dashboard)/analytics/page.tsx), [dashboard/page.tsx](frontend/src/app/(dashboard)/dashboard/page.tsx) |
| **Testing & Cloud Deployment** | [test_api.py](backend/tests/test_api.py) (10 end-to-end pytest tests), [backend/Dockerfile](backend/Dockerfile), [backend/vercel.json](backend/vercel.json) | [frontend/Dockerfile](frontend/Dockerfile), [frontend/vercel.json](frontend/vercel.json), [docker-compose.yml](docker-compose.yml) |

---

## Demo Accounts & RBAC Personas

All 4 enterprise roles are pre-seeded (password: `password123`):

| Role | Email | Permissions Scope |
| --- | --- | --- |
| **Product Manager** | `pm@aiproduct.io` | Full CRUD on products/features/AI Brain, AI prioritization, Jira/Trello sync, Team & RBAC management |
| **Developer** | `dev@aiproduct.io` | Sprint tasks, AI Brain & feature updates, bug triage, Jira/Trello sync, DORA/performance analytics |
| **Marketer** | `marketer@aiproduct.io` | Customer feedback & NLP sentiment, competitor SWOT matrix, launch roadmap, growth analytics |
| **Executive** | `exec@aiproduct.io` | Portfolio governance, revenue & ML forecasts, executive board briefs, AI Brain oversight |

---

## Quickstart & Local Setup

### 1. Start the Python AI/ML Backend (Port 8000)

```powershell
# In project root
$env:PYTHONPATH="backend"
python backend/app/seed.py
python -m uvicorn app.main:app --reload --port 8000 --app-dir backend
```

API documentation will be live at `http://localhost:8000/docs`.

### 2. Start the Next.js Frontend (Port 3000)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

### 3. Docker Compose (Full Stack)

```powershell
docker compose up --build
```

---

## Verification & Testing

```powershell
# Run full backend functional test suite (10/10 tests)
$env:PYTHONPATH="backend"
pytest backend/tests/test_api.py -v

# Run frontend production build check (15/15 routes)
cd frontend
npm run build
```
