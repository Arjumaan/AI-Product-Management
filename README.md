# OmniAI Product Management Platform

An enterprise-grade **AI-Powered Product Management Platform** built with **Next.js 14+ (App Router)** and **Python FastAPI AI/ML Microservice**, styled with a tactile **White Neomorphic Design System** featuring **Pure White highlights**, **Crimson Red alerts**, and **Ocean Blue accents**.

---

## 🚀 Key Capabilities

1. **Role-Based Access Control (RBAC) & Email Verification**:
   - 4 pre-seeded enterprise personas with 1-click simulation:
     - 💼 **Product Manager** (`pm@aiproduct.io` / `password123`) - Full CRUD & AI priorization governance
     - 💻 **Developer / Tech Lead** (`dev@aiproduct.io` / `password123`) - Roadmap execution & Jira sprint synchronization
     - 📈 **Marketer** (`marketer@aiproduct.io` / `password123`) - Customer feedback & competitor SWOT matrix
     - 👑 **Executive (CEO)** (`exec@aiproduct.io` / `password123`) - Global KPI analytics & predictive sales forecasts
   - Cryptographic email verification flow.

2. **Customer Voice & NLP Sentiment Engine**:
   - Real-time polarity classification (`-1.0` to `+1.0`) using calibrated lexicon and rule models.
   - Aspect classification into `UI/UX`, `Performance`, `Pricing`, `Bug`, `Feature Request`.
   - Pain point extraction and customer feedback triage.

3. **AI Roadmap & Prioritization Engine**:
   - Multi-criteria decision models:
     - **RICE Score**: $(\text{Reach} \times \text{Impact} \times \text{Confidence}) / \text{Effort}$
     - **WSJF Score**: $\text{Cost of Delay} / \text{Effort}$
     - **Blended AI Score**: Incorporates live customer sentiment urgency and competitive market factors.
   - 3 interactive views: Horizon Board (`Now`, `Next`, `Later`), 2D Value vs. Effort Matrix, and Backlog Table.

4. **Predictive ML Sales & Churn Forecaster**:
   - Scikit-Learn time-series regression modeling historical MRR and active users.
   - Forward 6-month projections with 95% statistical confidence intervals ($R^2 \ge 0.94$).
   - Automated retention and churn risk early warning alerts.

5. **Live Project Management Connectors**:
   - **Atlassian Jira Cloud REST API v3**: Epics and sprint synchronization with live issue status reflection.
   - **Trello REST API v1**: Bi-directional Kanban card sync across Backlog, Doing, and Done.

---

## 🎨 Design System: White Neomorphism

* **Canvas Background**: `#F0F4F8` (Off-white tinted slate for high-contrast soft shadows).
* **Extruded Card**: Dual soft shadow (`-8px -8px 18px rgba(255,255,255,0.95)`, `8px 8px 18px rgba(163,177,198,0.45)`).
* **Inset Inputs & Active Tabs**: Tactile debossed styling (`inset 4px 4px 8px rgba(163,177,198,0.4)`).
* **Pure White (`#FFFFFF`)**: Base surface glow, light highlights, and card headers.
* **Ocean Blue (`#0077B6`)**: Primary CTAs, AI prioritization scores, positive sentiment, and trendlines.
* **Crimson Red (`#DC2626`)**: Churn risk alerts, negative sentiment warnings, and critical blockers.

---

## 🛠️ Quickstart & Local Setup

### 1. Start the Python AI/ML Backend (Port 8000)

```powershell
# In project root
$env:PYTHONPATH="backend"
python backend/app/seed.py    # Seeds users, products, features, metrics
python -m uvicorn app.main:app --reload --port 8000 --app-dir backend
```

API documentation will be live at: `http://localhost:8000/docs`

### 2. Start the Next.js Frontend (Port 3000)

```powershell
cd frontend
npm run dev
```

Open your browser at `http://localhost:3000`.

---

## 🧪 Testing

```powershell
# Run backend pytest suite
$env:PYTHONPATH="backend"
pytest backend/tests/test_api.py

# Run frontend build check
cd frontend
npm run build
```
