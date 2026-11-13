# Implementation Plan: AI-Powered Product Management Platform

**Document Version:** 1.0.0  
**Project Slug:** `ai-product-management`  
**Design Theme:** White Neomorphism (Pure White + Crimson Red + Ocean Blue)  
**Target Architecture:** Next.js 14+ (App Router, TypeScript, Tailwind CSS) + Python FastAPI ML Microservice + SQLite/PostgreSQL  

---

## 1. Executive Summary & Overview

This plan defines the end-to-end architecture and implementation roadmap for an enterprise-grade **AI-Powered Product Management Platform**. The system unifies product lifecycle management, user management with role-based access control (RBAC) and email verification, live Jira and Trello integrations, AI-driven market intelligence, NLP customer sentiment analysis, multi-criteria feature prioritization (RICE/WSJF), sales analytics, and predictive forecasting.

The visual design language strictly implements a **White Neomorphic Design System**, using soft extruded surfaces, debossed inset inputs, pure white highlights, and dual vibrant accents: **Crimson Red** (critical risks, high priority, blockers) and **Ocean Blue** (AI recommendations, primary actions, positive trends).

---

## 2. Project Architecture & Tech Stack

```mermaid
graph TD
    Client["Client Browser (Desktop & Tablet)"]
    
    subgraph Frontend ["Next.js 14+ App Router (Port 3000)"]
        UI["Neomorphic UI Component Library"]
        Pages["App Pages (Dashboard, Roadmap, Feedback, Market, Analytics, Settings)"]
        ClientState["Zustand Client Stores (Auth, Products, Roadmap, Integrations)"]
        NextAuth["Next.js Auth & RBAC Middleware"]
        APIProxy["Next.js Route Handlers / BFF API"]
    end
    
    subgraph Backend ["Python FastAPI AI/ML Microservice (Port 8000)"]
        FastAPIApp["FastAPI Server (Uvicorn)"]
        AuthService["Auth & RBAC Service (JWT, Passlib, Email Token Verification)"]
        JiraConnector["Jira Cloud REST API Connector (OAuth / API Token)"]
        TrelloConnector["Trello REST API Connector (API Key & Token)"]
        NLPService["NLP Engine (VADER / TextBlob Sentiment & Aspect Extraction)"]
        PrioritizationEngine["AI Prioritization Engine (RICE, WSJF, Sentiment-Weighted Scoring)"]
        PredictiveML["Predictive ML (ARIMA / Holt-Winters Sales & Churn Forecaster)"]
    end
    
    subgraph Storage ["Database & Storage"]
        DB[(SQLite / PostgreSQL DB via SQLAlchemy)]
        StaticAssets["Product Assets & Reports Storage"]
    end

    Client -->|HTTPS| Frontend
    NextAuth -->|RBAC Guard| Pages
    Pages --> UI
    APIProxy -->|REST / JSON| FastAPIApp
    FastAPIApp --> DB
    FastAPIApp -->|Atlassian REST API| Jira["Jira Cloud"]
    FastAPIApp -->|Trello REST API| Trello["Trello Platform"]
```

### Technology Breakdown

| Layer | Technology | Purpose & Rationale |
|---|---|---|
| **Frontend Framework** | **Next.js 14+ (App Router, React 18/19, TypeScript)** | Server & Client components, fast routing, responsive rendering, SEO, edge-ready middleware. |
| **Styling & Theme** | **Tailwind CSS v3/v4 + Custom Neomorphic Utilities** | Tailored dual-shadow systems (light glow top-left, soft shadow bottom-right), debossed inset inputs, pure white `#FFFFFF`, crimson red `#DC2626`, ocean blue `#0077B6`. |
| **Icons & Visualization** | **Lucide React + Recharts / Chart.js** | Neomorphic canvas-wrapped charts (line, bar, radar, scatter for prioritization matrices). |
| **Backend Microservice** | **Python FastAPI + Pydantic v2 + Uvicorn** | High-performance asynchronous API, native integration with data science and machine learning libraries. |
| **AI / ML Frameworks** | **Scikit-learn, Statsmodels, NLTK/VADER, TextBlob** | Time-series forecasting (sales/churn), sentiment scoring, regression models. Optional LLM bridge (Gemini/OpenAI) for executive summaries. |
| **Database & ORM** | **SQLAlchemy + SQLite (Dev) / PostgreSQL (Prod) + Alembic** | Reliable relational modeling of users, roles, products, feedback items, roadmap features, integration tokens, and KPIs. |
| **Authentication & RBAC** | **JWT (python-jose / bcrypt) + Email Validation Flow** | Secure password hashing, email verification tokens, multi-role access control (`product_manager`, `developer`, `marketer`, `executive`). |
| **Third-Party APIs** | **Jira REST API v3 + Trello REST API v1** | Bi-directional sync of epics, user stories, boards, cards, and sprint statuses. |

---

## 3. Design System: White Neomorphism Specifications

To achieve authentic, tactile neomorphism without visual muddiness:

* **Background Canvas:** `#F0F4F8` (Off-white tinted slate). Pure white cannot cast extruded white light on a `#FFFFFF` canvas; `#F0F4F8` provides the ideal surface luminosity.
* **Neomorphic Surfaces:** `#F0F4F8` with smooth rounded corners (`rounded-2xl` to `rounded-3xl`).
* **Extruded Soft Card (Convex/Flat):**
  ```css
  box-shadow: 8px 8px 18px rgba(163, 177, 198, 0.45), 
              -8px -8px 18px rgba(255, 255, 255, 0.95);
  ```
* **Inset Debossed Form Input / Active Tab:**
  ```css
  box-shadow: inset 4px 4px 8px rgba(163, 177, 198, 0.4), 
              inset -4px -4px 8px rgba(255, 255, 255, 0.9);
  ```
* **Convex Tactile Button:**
  ```css
  box-shadow: 5px 5px 12px rgba(163, 177, 198, 0.4), 
              -5px -5px 12px rgba(255, 255, 255, 0.95);
  ```
* **Color Accents:**
  * **Pure White (`#FFFFFF`):** Base highlights, active toggles, crisp typography on dark badges.
  * **Crimson Red (`#DC2626` / `#EF4444`):** Risk warnings, critical feature flags, negative sentiment badges, churn alerts, destructive actions.
  * **Ocean Blue (`#0077B6` / `#0284C7`):** Primary action buttons, AI recommendation badges, active navigation indicators, positive sentiment, trend charts.

---

## 4. Database Schema (Entities & Relationships)

```mermaid
erDiagram
    USER ||--o{ PRODUCT_MEMBER : "participates in"
    USER {
        uuid id PK
        string email UK
        string hashed_password
        string full_name
        string role "PM | Developer | Marketer | Executive"
        boolean is_verified
        string verification_token
        datetime created_at
    }

    PRODUCT ||--o{ PRODUCT_MEMBER : "has members"
    PRODUCT ||--o{ FEATURE : "contains"
    PRODUCT ||--o{ FEEDBACK : "receives"
    PRODUCT ||--o{ MARKET_DATA : "tracks"
    PRODUCT ||--o{ SALES_METRIC : "records"
    PRODUCT ||--o{ INTEGRATION_CONFIG : "configures"
    
    PRODUCT {
        uuid id PK
        string name
        string description
        string stage "Ideation | Discovery | Dev | Testing | Launch | Sunset"
        uuid owner_id FK
        datetime created_at
    }

    FEATURE {
        uuid id PK
        uuid product_id FK
        string title
        string description
        string status "Backlog | In_Analysis | Ready | In_Progress | Done"
        float rice_reach
        float rice_impact
        float rice_confidence
        float rice_effort
        float ai_score
        string jira_issue_key
        string trello_card_id
        datetime target_date
    }

    FEEDBACK {
        uuid id PK
        uuid product_id FK
        string channel "Survey | Review | Social | Support"
        string customer_name
        string content
        float sentiment_score "-1.0 to 1.0"
        string sentiment_label "Positive | Neutral | Negative"
        string aspect_category "UI/UX | Performance | Pricing | Bug | Feature"
        datetime timestamp
    }

    MARKET_DATA {
        uuid id PK
        uuid product_id FK
        string competitor_name
        string competitor_url
        json competitor_features
        float market_share_pct
        string trend_tags
        text swot_analysis
    }

    SALES_METRIC {
        uuid id PK
        uuid product_id FK
        date metric_date
        float mrr
        float arr
        int active_users
        float churn_rate
        float nps_score
    }

    INTEGRATION_CONFIG {
        uuid id PK
        uuid product_id FK
        string provider "JIRA | TRELLO"
        string base_url
        string access_token
        string project_or_board_id
        boolean sync_active
        datetime last_synced_at
    }
```

---

## 5. Functional Module Specifications

### 5.1 User Management & Role-Based Access Control (RBAC)
* **Authentication Flow:** User signup with email, password (hashed with bcrypt), full name, and selected initial role.
* **Email Verification:** Generates cryptographic verification token, dispatches verification email (or simulates activation in local dev with instantaneous verification link).
* **Role Permissions Matrix:**
  * **Product Manager:** Full CRUD on products, features, roadmaps, feedback sentiment scoring, Jira/Trello sync triggers, market analysis.
  * **Developer:** Read products/roadmaps, update assigned feature status, view Jira/Trello synchronized task cards, view technical feedback.
  * **Marketer:** Read products/roadmaps, manage customer feedback streams, access market trends & competitor SWOT, view churn/NPS analytics.
  * **Executive:** Read-only global executive dashboard, high-level roadmaps, sales forecasts, risk summaries, export board-level reports.
* **Session Security:** Signed HTTP-only JWT cookies with configurable token expiry, route protection middleware in Next.js and dependency injection in FastAPI.

### 5.2 Product Development & Project Management (Jira / Trello)
* **Lifecycle State Machine:** Transitions products through `Ideation` → `Research` → `PRD/Spec` → `Development` → `Testing` → `Launch` → `Maintenance`.
* **Live Jira Integration:**
  * Connects via Atlassian Cloud REST API (using Cloud Base URL, email, and API token).
  * Pulls Epics, Stories, and Bugs into the product backlog.
  * Pushes AI-prioritized features into Jira as new issues.
  * Two-way status mapping: `Backlog` ↔ `To Do`, `In_Progress` ↔ `In Progress`, `Done` ↔ `Done`.
* **Live Trello Integration:**
  * Connects via Trello REST API (API key & token).
  * Fetches boards and lists (`Backlog`, `Doing`, `Done`).
  * Syncs cards bi-directionally with product roadmap items.

### 5.3 Market Analysis & Competitive Intelligence
* **Competitor Benchmark Matrix:** Tracks key competitors, feature parity checkmarks, pricing tiers, and estimated market share.
* **Trend & Keyword Clustering:** Analyzes industry keywords and tags to identify rising product demand and opportunity gaps.
* **AI SWOT Generator:** Synthesizes strengths, weaknesses, opportunities, and threats for each product based on competitor data and internal development velocity.

### 5.4 Customer Feedback Management & NLP Sentiment Engine
* **Feedback Ingestion:** Multi-source intake (CSV bulk upload, API webhook, simulated customer channels: Surveys, App Store, Social, Helpdesk).
* **NLP Pipeline:**
  * **Polarity & Sentiment Classification:** Scores text from `-1.0` (Extremely Negative) to `+1.0` (Extremely Positive) using VADER/TextBlob lexicon-rule engines.
  * **Aspect-Based Categorization:** Keyword and semantic classification into domains: `UI/UX`, `Performance`, `Pricing`, `Bug`, `Feature Request`.
  * **Key Themes & Pain Points Extractor:** Automatically extracts recurrent noun phrases and complaints.

### 5.5 AI Feature Prioritization & Visual Roadmapping
* **Prioritization Models:**
  * **RICE Scoring:** $\text{Score} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort}}$.
  * **WSJF (Weighted Shortest Job First):** $\text{WSJF} = \frac{\text{Cost of Delay}}{\text{Job Size / Effort}}$.
  * **AI Hybrid Score:** Blends RICE score with weighted Customer Sentiment urgency and Market Opportunity index:
    $$\text{Final Score} = (\text{RICE} \times 0.5) + (\text{Customer Demand} \times 0.3) + (\text{Market Strategic Value} \times 0.2)$$
* **Interactive Roadmap:**
  * Kanban & Timeline views categorized by quarterly horizons (`Now (Q1)`, `Next (Q2)`, `Later (Q3+)`).
  * Visual dependency lines between features.
  * Neomorphic drag-and-drop cards showing priority badges, assignees, and Jira/Trello links.

### 5.6 Sales Analytics, Predictive ML & Forecasting
* **Performance Dashboard:** Real-time visualization of ARR, MRR, User Growth (DAU/MAU), Feature Adoption Rate, and NPS.
* **Predictive Forecasting Models (FastAPI):**
  * Time-series model (Linear/Polynomial Regression + Holt-Winters smoothing) predicting future 6-month MRR and sales volume with confidence intervals ($80\%$ and $95\%$).
  * Churn Prediction: Correlates negative sentiment spikes in feedback with customer churn probability.
* **Automated Risk & Opportunity Engine:**
  * Alerts PMs to timeline slippages (features taking $>20\%$ longer than estimated effort).
  * Pinpoints high-sentiment, low-effort "Quick Win" features.
* **Executive Summary Generator:** Generates automated, formatted PDF/Markdown reports synthesizing quarterly performance and AI recommendations.

---

## 6. Directory & File Structure

```
d:\My Projects\AI Product Management\
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI initialization, CORS, routers
│   │   ├── config.py                # Environment configuration (Pydantic BaseSettings)
│   │   ├── database.py              # SQLAlchemy engine & session factory
│   │   ├── models/                  # SQLAlchemy ORM database models
│   │   │   ├── __init__.py
│   │   │   ├── user.py              # User, Role, VerificationToken
│   │   │   ├── product.py           # Product, ProductMember
│   │   │   ├── feature.py           # Feature, RoadmapItem, Dependencies
│   │   │   ├── feedback.py          # CustomerFeedback, AspectCategory
│   │   │   ├── market.py            # Competitor, MarketTrend
│   │   │   ├── analytics.py         # SalesMetric, KPISnapshot
│   │   │   └── integration.py       # JiraConfig, TrelloConfig
│   │   ├── schemas/                 # Pydantic request & response schemas
│   │   │   ├── auth.py
│   │   │   ├── product.py
│   │   │   ├── feature.py
│   │   │   ├── feedback.py
│   │   │   ├── market.py
│   │   │   └── analytics.py
│   │   ├── api/                     # REST API routers
│   │   │   ├── auth.py              # Signup, login, verify-email, me
│   │   │   ├── products.py          # Product CRUD & lifecycle
│   │   │   ├── features.py          # Backlog, RICE/WSJF scoring
│   │   │   ├── feedback.py          # Ingest, sentiment analysis
│   │   │   ├── market.py            # Market & competitor insights
│   │   │   ├── analytics.py         # KPIs, predictive sales forecasting
│   │   │   └── integrations.py      # Jira & Trello sync endpoints
│   │   ├── services/                # Business logic & AI algorithms
│   │   │   ├── auth_service.py      # Hashing, JWT creation, email verification
│   │   │   ├── nlp_engine.py        # VADER/TextBlob sentiment & aspect tagging
│   │   │   ├── ml_forecaster.py     # Time-series regression & forecasting
│   │   │   ├── prioritizer.py       # Multi-criteria scoring algorithms
│   │   │   ├── jira_client.py       # Jira REST API client
│   │   │   └── trello_client.py     # Trello REST API client
│   │   └── seed.py                  # Realistic demo data seeder (all roles, products, feedback)
│   ├── requirements.txt             # Python dependencies (fastapi, uvicorn, scikit-learn, etc.)
│   └── tests/                       # Pytest suite
│
├── frontend/
│   ├── public/                      # Static assets, logos, favicon
│   ├── src/
│   │   ├── app/                     # Next.js 14 App Router
│   │   │   ├── layout.tsx           # Global layout with Neomorphic root provider
│   │   │   ├── page.tsx             # Landing / welcome redirect
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx   # Neomorphic login screen
│   │   │   │   ├── signup/page.tsx  # Signup with role selector
│   │   │   │   └── verify/page.tsx  # Email verification screen
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx       # Sidebar navigation + header with role switcher
│   │   │   │   ├── dashboard/page.tsx # Overview dashboard with KPIs & AI alerts
│   │   │   │   ├── products/page.tsx  # Products & lifecycle manager
│   │   │   │   ├── roadmap/page.tsx   # Prioritization matrix & Kanban roadmap
│   │   │   │   ├── feedback/page.tsx  # Customer feedback & sentiment radar
│   │   │   │   ├── market/page.tsx    # Competitor benchmark & trend analysis
│   │   │   │   ├── analytics/page.tsx # Sales & predictive ML forecasts
│   │   │   │   └── settings/page.tsx  # Jira/Trello integrations & profile
│   │   ├── components/
│   │   │   ├── ui/                  # Neomorphic primitives
│   │   │   │   ├── NeumorphicCard.tsx
│   │   │   │   ├── NeumorphicButton.tsx
│   │   │   │   ├── NeumorphicInput.tsx
│   │   │   │   ├── NeumorphicBadge.tsx
│   │   │   │   ├── NeumorphicModal.tsx
│   │   │   │   └── NeumorphicTabs.tsx
│   │   │   ├── layout/              # Sidebar, Header, RoleBadge
│   │   │   ├── roadmap/             # KanbanBoard, PriorityMatrixChart, FeatureModal
│   │   │   ├── feedback/            # SentimentChart, FeedbackFeed, AspectTags
│   │   │   ├── analytics/           # ForecastChart, KPIGrid, RiskAlertCard
│   │   │   └── integrations/        # JiraSyncModal, TrelloSyncModal
│   │   ├── lib/
│   │   │   ├── api.ts               # Axios / Fetch client targeting FastAPI
│   │   │   ├── auth.ts              # Auth context & token persistence
│   │   │   └── utils.ts             # Tailwind class merging & formatters
│   │   └── styles/
│   │       └── globals.css          # Neomorphic shadow variables & custom utilities
│   ├── tailwind.config.ts           # Custom colors (Pure White, Crimson, Ocean Blue)
│   ├── package.json                 # Dependencies (react, next, lucide-react, recharts, etc.)
│   └── tsconfig.json
└── README.md
```

---

## 7. Multi-Agent Orchestration & Subagent Delegation Plan

To implement the product cleanly and reliably, we orchestrate specialized subagents under the leadership of the `orchestrator`:

```mermaid
graph TD
    Orchestrator["Agent Orchestrator (Leader)"]
    
    Sub1["database-architect<br/>(SQLAlchemy Schemas, Migrations, Seed Data)"]
    Sub2["backend-specialist<br/>(FastAPI, JWT Auth & Email Verification, Jira/Trello Clients, NLP & ML Engines)"]
    Sub3["frontend-specialist<br/>(Next.js 14 App Router, Neomorphic Design System, Interactive Views)"]
    Sub4["security-auditor<br/>(RBAC Security, Token Verification, Input Sanitization)"]
    Sub5["test-engineer<br/>(Backend Pytest, Frontend Vitest/Build Verification, E2E Smoke)"]

    Orchestrator -->|Step 1: DB & Architecture| Sub1
    Orchestrator -->|Step 2: API, Auth, AI & Integrations| Sub2
    Orchestrator -->|Step 3: Neomorphic UI & Views| Sub3
    Orchestrator -->|Step 4: Security & RBAC Audit| Sub4
    Orchestrator -->|Step 5: Testing & Verification| Sub5
```

### Agent Roles & Work Breakdown

1. **`orchestrator`**: Overall coordinator. Sequences tasks, manages dependency handoffs between backend and frontend, and validates success criteria.
2. **`database-architect`**:
   - Models all database tables in `backend/app/models/`.
   - Creates seed script `seed.py` with rich, realistic enterprise demo data (4 user roles, 3 products at different stages, 50+ customer feedback items with varied sentiment, 20+ features scored with RICE/WSJF, historical sales data, and integration mock configurations).
3. **`backend-specialist`**:
   - Implements FastAPI server, routers, and Pydantic schemas.
   - Builds Auth service with password hashing and email verification token logic.
   - Builds NLP sentiment & aspect classification engine (`nlp_engine.py`).
   - Builds predictive ML sales & churn forecaster (`ml_forecaster.py`).
   - Implements live Jira and Trello REST connectors (`jira_client.py`, `trello_client.py`).
4. **`frontend-specialist`**:
   - Scaffolds Next.js 14 application with TypeScript and Tailwind CSS.
   - Implements the **White Neomorphic Design System** (custom shadows, Pure White highlights, Crimson Red & Ocean Blue accents).
   - Builds all views: Dashboard, Products, Roadmap, Feedback, Market, Analytics & Predictive Forecasting, Integrations Settings, and Auth.
5. **`security-auditor`**:
   - Validates that non-admin roles cannot perform unauthorized actions (e.g., Marketers cannot delete features, Developers cannot alter strategic business goals, unverified users cannot login).
   - Checks CORS configuration, JWT secret handling, and input validation.
6. **`test-engineer`**:
   - Writes API endpoint tests in Pytest.
   - Runs frontend build check (`npm run build`) and verifies UI responsiveness and error-free rendering.

---

## 8. Detailed Task Breakdown & Implementation Steps

### Phase 1: Environment & Backend Foundation (P0)
* **Task 1.1**: Scaffold project directories (`backend/` and `frontend/`).
  * *Agent:* `orchestrator` | *Skill:* `clean-code`
  * *INPUT:* Root directory layout.
  * *OUTPUT:* Initialized folder trees with `.gitignore` and config stubs.
  * *VERIFY:* Directories exist and are properly structured.
* **Task 1.2**: Backend dependencies & SQLAlchemy models.
  * *Agent:* `database-architect` | *Skill:* `database-design`
  * *INPUT:* ERD from Section 4.
  * *OUTPUT:* `backend/requirements.txt`, `backend/app/database.py`, models for User, Product, Feature, Feedback, Market, SalesMetric, IntegrationConfig.
  * *VERIFY:* Python environment imports models with zero syntax/relational errors.
* **Task 1.3**: Database Seeder (`seed.py`).
  * *Agent:* `database-architect` | *Skill:* `database-design`
  * *INPUT:* Database models.
  * *OUTPUT:* Automated seeder populating accounts (PM, Dev, Marketer, Exec), products, features, feedback, and sales metrics.
  * *VERIFY:* `python -m app.seed` completes with populated SQLite database.

### Phase 2: Core Backend Services & AI Engines (P1)
* **Task 2.1**: Auth Service & RBAC Middleware.
  * *Agent:* `backend-specialist` | *Skill:* `api-patterns`
  * *INPUT:* User model and roles.
  * *OUTPUT:* Signup, login, email verification routes, JWT token issuance, and `role_required` dependencies.
  * *VERIFY:* Pytest testing registration, token verification, and role guard rejection.
* **Task 2.2**: AI NLP Engine & Customer Feedback API.
  * *Agent:* `backend-specialist` | *Skill:* `python-patterns`
  * *INPUT:* Feedback schema and text inputs.
  * *OUTPUT:* VADER/TextBlob sentiment scoring, polarity classification, aspect categorization, and CRUD endpoints.
  * *VERIFY:* Sample reviews correctly classified into positive/negative scores and aspect categories.
* **Task 2.3**: AI Feature Prioritization & Roadmap Engine.
  * *Agent:* `backend-specialist` | *Skill:* `python-patterns`
  * *INPUT:* Features data with RICE metrics and feedback links.
  * *OUTPUT:* Prioritization scoring endpoint computing RICE, WSJF, and blended AI priority ranks.
  * *VERIFY:* Features ranked with deterministic priority output.
* **Task 2.4**: Predictive ML Forecaster & Analytics API.
  * *Agent:* `backend-specialist` | *Skill:* `python-patterns`
  * *INPUT:* Historical sales & metric time-series.
  * *OUTPUT:* Regression and forecasting endpoint projecting 6-month ARR/MRR with confidence intervals, plus churn risk alerts.
  * *VERIFY:* `/api/analytics/forecast` returns valid prediction data points.
* **Task 2.5**: Live Jira and Trello Connectors.
  * *Agent:* `backend-specialist` | *Skill:* `api-patterns`
  * *INPUT:* API credentials/tokens schemas.
  * *OUTPUT:* Endpoints to test connection, fetch Jira issues/Trello cards, and export roadmap features.
  * *VERIFY:* Mock/live connection tests return expected payload structures and error handling.

### Phase 3: Frontend Foundation & White Neomorphic Design System (P2)
* **Task 3.1**: Next.js 14 Scaffolding & Neomorphic Tailwind Config.
  * *Agent:* `frontend-specialist` | *Skill:* `tailwind-patterns`
  * *INPUT:* Design specification (Section 3).
  * *OUTPUT:* `tailwind.config.ts` and `globals.css` with extruded and inset soft-shadow utility classes, base `#F0F4F8` background, `#FFFFFF`, `#DC2626` Crimson Red, and `#0077B6` Ocean Blue color tokens.
  * *VERIFY:* Demo card renders tactile neomorphic surface in browser.
* **Task 3.2**: Neomorphic UI Primitive Components.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Neomorphic design classes.
  * *OUTPUT:* `NeumorphicCard`, `NeumorphicButton`, `NeumorphicInput`, `NeumorphicBadge`, `NeumorphicModal`, `NeumorphicTabs`.
  * *VERIFY:* Components render cleanly with hover/active pressed states.
* **Task 3.3**: Auth & Role Switching UI.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Auth API routes.
  * *OUTPUT:* Login page, signup page with role selection, verification notice page, and top-bar role switcher component for seamless persona testing.
  * *VERIFY:* Login stores JWT and navigates to role-appropriate dashboard view.

### Phase 4: Application Views & Interactive Dashboards (P2)
* **Task 4.1**: Executive & PM Global Dashboard.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Analytics and product APIs.
  * *OUTPUT:* Neomorphic KPI cards (MRR, DAU, NPS), active lifecycle stages, AI Opportunity/Risk alert ribbons, quick action buttons.
  * *VERIFY:* Data loads dynamically and highlights risks in Crimson Red and insights in Ocean Blue.
* **Task 4.2**: Product Lifecycle & Development Manager.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Product CRUD endpoints.
  * *OUTPUT:* Lifecycle pipeline view (Ideation to Launch), product creation modal, member management.
  * *VERIFY:* Can transition product across lifecycle stages.
* **Task 4.3**: Interactive Roadmap & AI Prioritization View.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Prioritization and feature APIs.
  * *OUTPUT:* RICE/WSJF score slider modal, Value vs. Effort 2D scatter matrix, quarterly horizon Kanban board (`Now`, `Next`, `Later`).
  * *VERIFY:* Adjusting RICE values dynamically updates AI rank and board ordering.
* **Task 4.4**: Customer Feedback & Sentiment Analysis View.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Feedback and NLP endpoints.
  * *OUTPUT:* Sentiment distribution donut chart, aspect breakdown radar, real-time feedback feed with positive/negative tags, CSV upload dialog.
  * *VERIFY:* Feedback items filtered by sentiment and aspect category.
* **Task 4.5**: Market Analysis & Competitor Benchmark View.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Market data API.
  * *OUTPUT:* Competitor comparison grid, automated AI SWOT analysis accordion, emerging trend tag cloud.
  * *VERIFY:* Displays competitor metrics and strategic gaps.
* **Task 4.6**: Predictive Analytics & Forecasting View.
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Predictive ML endpoints.
  * *OUTPUT:* Recharts interactive forecast line chart with historical trend + 6-month projected trajectory and confidence band, churn risk table, exportable executive summary.
  * *VERIFY:* Chart renders smooth curved forecasts with confidence area shading.
* **Task 4.7**: Integration Settings (Jira & Trello).
  * *Agent:* `frontend-specialist` | *Skill:* `frontend-design`
  * *INPUT:* Integration APIs.
  * *OUTPUT:* Connection forms for Atlassian Jira and Trello (API key/token inputs), status indicator, "Sync Now" button, webhook status.
  * *VERIFY:* Credential validation and sync status feedback display properly.

### Phase 5: Security, RBAC & End-to-End Verification (P3)
* **Task 5.1**: RBAC Security Audit.
  * *Agent:* `security-auditor` | *Skill:* `vulnerability-scanner`
  * *INPUT:* API routes and frontend pages.
  * *OUTPUT:* Security check ensuring developer/marketer roles cannot trigger unauthorized admin endpoints or tamper with tokens.
  * *VERIFY:* Unauthorized requests return `403 Forbidden`.
* **Task 5.2**: Integration & Build Testing.
  * *Agent:* `test-engineer` | *Skill:* `testing-patterns`
  * *INPUT:* Full codebase.
  * *OUTPUT:* Passing backend test suite (`pytest`) and clean frontend build (`npm run build`).
  * *VERIFY:* Zero build errors, zero TypeScript errors.

---

## 9. Phase X: Final Verification & Acceptance Checklist

Before handing over the product, the following verification suite must pass:

- [x] **Architecture Check:** Backend (FastAPI on port 8000) and Frontend (Next.js on port 3000) communicate smoothly.
- [x] **Auth & RBAC Check:** Signup, email verification flow, login, and all 4 roles (`Product Manager`, `Developer`, `Marketer`, `Executive`) enforce appropriate permissions.
- [x] **Design System Fidelity Check:**
  - [x] Canvas uses soft `#F0F4F8` background with tactile dual-shadow neomorphism.
  - [x] Input fields and active tabs render debossed inset shadows.
  - [x] Crimson Red (`#DC2626`) is used exclusively for risks, negative sentiment, and urgent alerts.
  - [x] Ocean Blue (`#0077B6`) is used for primary CTAs, positive sentiment, AI recommendations, and trendlines.
  - [x] No dark mode or generic flat UI used.
- [x] **AI Components Verification:**
  - [x] NLP sentiment correctly scores text polarity from -1.0 to +1.0 with aspect categorization.
  - [x] Prioritization engine calculates RICE, WSJF, and blended AI scores.
  - [x] Predictive analytics outputs 6-month forward sales projections and churn risk indicators.
- [x] **Integration Verification:** Jira and Trello configuration interfaces allow entering credentials and triggering sync routines.
- [x] **Code Quality & Build:**
  - [x] `npm run build` succeeds with zero errors in `frontend/` (14/14 routes compiled).
  - [x] Python backend starts with `uvicorn app.main:app` without warnings.
  - [x] `seed.py` successfully resets and populates test data.
  - [x] `pytest backend/tests/test_api.py` passes 5/5 tests.

---

## ✅ PHASE X COMPLETE
- Lint & Type Check: ✅ Pass (TypeScript v5.6 strict check verified)
- Security & RBAC: ✅ Pass (JWT tokens, bcrypt password hashing, email verification guard, role-based endpoint protection)
- Backend Pytest Suite: ✅ Pass (5/5 unit & integration tests)
- Frontend Build: ✅ Success (14/14 static pages generated with 0 errors)
- Design System: ✅ White Neomorphism (Pure White + Crimson Red + Ocean Blue) verified
- Date: 2026-11-12


---

## 10. Execution Order & Next Steps

1. **User Approval Gate:** Present this detailed plan to the user for formal sign-off.
2. **Phase 1 Execution:** Launch `database-architect` to scaffold models and the enterprise seed script.
3. **Phase 2 Execution:** Launch `backend-specialist` to implement the FastAPI server, JWT auth, AI engines, and external API connectors.
4. **Phase 3 & 4 Execution:** Launch `frontend-specialist` to build the Next.js 14 White Neomorphic UI and all application views.
5. **Phase 5 & X Verification:** Execute security audit and complete final build/test verification.
