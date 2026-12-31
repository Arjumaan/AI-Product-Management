import uuid
import math
from datetime import datetime, date, timedelta
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.product import Product
from app.models.feature import Feature
from app.models.feedback import Feedback
from app.models.market import MarketData
from app.models.analytics import SalesMetric
from app.services.prioritizer import compute_rice, compute_wsjf, calculate_blended_ai_priority
from app.services.nlp_engine import analyze_sentiment
from app.services.ml_forecaster import train_and_forecast_sales


_DOMAIN_KEYWORDS = {
    "fintech": ["pay", "payment", "bank", "finance", "fintech", "wallet", "invoice", "crypto", "lending", "tax"],
    "health": ["health", "medical", "clinic", "patient", "care", "telehealth", "wellness", "fitness", "bio"],
    "ecommerce": ["shop", "store", "commerce", "retail", "cart", "checkout", "inventory", "marketplace", "order"],
    "devtools": ["api", "sdk", "dev", "code", "cloud", "ci/cd", "deploy", "kubernetes", "monitor", "security"],
}


def _detect_domain(name: str, description: str) -> str:
    text = f"{name} {description}".lower()
    for domain, kws in _DOMAIN_KEYWORDS.items():
        if any(kw in text for kw in kws):
            return domain
    return "saas"


def _get_role_users(db: Session) -> Dict[str, User]:
    users = db.query(User).all()
    role_map: Dict[str, User] = {}
    for u in users:
        if u.role not in role_map:
            role_map[u.role] = u
    return role_map


def bootstrap_product_with_ai(
    db: Session,
    owner: User,
    name: str,
    description: str,
    stage: str = "Discovery",
    target_market: str = "B2B SaaS",
    product_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Inbuilt OmniAI Brain:
    Given a new (or existing) active product, automatically drafts and persists:
    - Product record (if product_id is not supplied)
    - 8 prioritized features/tasks across Now/Next/Later with RICE/WSJF/AI scores,
      timelines, dependencies, and automatic role-based assignment
      (product_manager, developer, marketer, executive)
    - 3 competitive intelligence profiles
    - 5 multi-channel customer feedback items analyzed by the NLP Sentiment Engine
    - 6 months of historical sales/KPI metrics + 6-month Scikit-Learn ML forecast
    """
    domain = _detect_domain(name, description)
    role_users = _get_role_users(db)

    if product_id:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise ValueError("Target product not found")
    else:
        product = Product(
            id=str(uuid.uuid4()),
            name=name,
            description=description or f"AI-orchestrated {target_market} initiative for {name}.",
            stage=stage,
            target_launch_date=datetime.utcnow() + timedelta(days=90),
            owner_id=owner.id,
        )
        db.add(product)
        db.flush()

    # 1. Generate domain-aware features & role-assigned tasks
    domain_blueprints = {
        "fintech": [
            ("Automated KYC/AML Compliance & Fraud Engine", "Integrate real-time risk scoring and identity verification webhooks.", "Now", "In_Progress", 4200, 3.0, 0.9, 3.0, 95, "developer", None, 21),
            ("Instant Settlement & Ledger Reconciliation API", "High-throughput double-entry ledger with idempotent payout retries.", "Now", "Backlog", 3600, 3.0, 0.85, 3.5, 90, "developer", "Automated KYC/AML Compliance & Fraud Engine", 35),
            ("Enterprise CFO Spend & Cashflow Dashboard", "Executive KPI cockpit with burn-rate alerts and audit exports.", "Next", "Backlog", 2400, 2.5, 0.8, 2.0, 82, "executive", "Instant Settlement & Ledger Reconciliation API", 50),
            ("Tiered Transaction Pricing & Usage Packaging", "Define freemium vs enterprise interchange pricing tiers.", "Now", "In_Progress", 3100, 2.5, 0.85, 1.5, 85, "product_manager", None, 18),
            ("FinTech Compliance & Trust Launch Campaign", "Publish SOC2/PCI trust center and launch partner case studies.", "Next", "Backlog", 2900, 2.0, 0.8, 1.5, 78, "marketer", "Tiered Transaction Pricing & Usage Packaging", 45),
        ],
        "health": [
            ("HIPAA-Compliant Patient Intake & Triage AI", "End-to-end encrypted symptom intake with NLP summarization.", "Now", "In_Progress", 4500, 3.0, 0.9, 3.0, 96, "developer", None, 20),
            ("EHR / HL7 FHIR Bi-Directional Sync", "Connect clinical records and appointment webhooks securely.", "Now", "Backlog", 3400, 3.0, 0.8, 4.0, 88, "developer", "HIPAA-Compliant Patient Intake & Triage AI", 40),
            ("Clinician Usability & Care-Pathway UX", "Streamline consultation workflow to cut charting time by 40%.", "Now", "In_Progress", 3800, 2.8, 0.9, 2.0, 90, "product_manager", None, 25),
            ("Hospital Network Go-To-Market Playbook", "Clinical outcomes whitepaper and regional provider outreach.", "Next", "Backlog", 2600, 2.2, 0.8, 1.5, 76, "marketer", "Clinician Usability & Care-Pathway UX", 55),
            ("Healthcare Compliance & Reimbursement ROI Model", "Board-level unit economics and payer contract approval.", "Later", "Backlog", 1900, 2.5, 0.75, 1.5, 80, "executive", "EHR / HL7 FHIR Bi-Directional Sync", 75),
        ],
        "ecommerce": [
            ("1-Click AI Smart Checkout & Cart Recovery", "Personalized upsell prompts and frictionless payment flow.", "Now", "In_Progress", 5000, 3.0, 0.95, 2.5, 95, "developer", None, 18),
            ("Real-Time Inventory & Demand Forecasting", "Predict SKU stockouts 30 days ahead using historical velocity.", "Now", "Backlog", 3900, 2.8, 0.85, 3.0, 88, "developer", "1-Click AI Smart Checkout & Cart Recovery", 35),
            ("Merchant Onboarding & Conversion Funnel UX", "Reduce store setup time from 45 minutes to under 5 minutes.", "Now", "In_Progress", 4100, 2.5, 0.9, 2.0, 86, "product_manager", None, 22),
            ("Omnichannel Retention & Social Ad Attribution", "Track ROAS across Meta, Google, and email lifecycle flows.", "Next", "Backlog", 3300, 2.3, 0.85, 1.5, 80, "marketer", "Merchant Onboarding & Conversion Funnel UX", 48),
            ("GMV Margin & Wholesale Partnership Strategy", "Approve enterprise merchant revenue-share agreements.", "Later", "Backlog", 2200, 2.4, 0.8, 1.2, 78, "executive", None, 70),
        ],
        "devtools": [
            ("Zero-Latency Edge SDK & CLI Telemetry", "Sub-20ms instrumentation with automatic error trace capture.", "Now", "In_Progress", 4600, 3.0, 0.9, 3.0, 94, "developer", None, 21),
            ("GitHub Actions & CI/CD Pipeline Gates", "Automated PR checks, canary rollouts, and instant rollbacks.", "Now", "Backlog", 3700, 2.8, 0.85, 2.5, 89, "developer", "Zero-Latency Edge SDK & CLI Telemetry", 35),
            ("Developer Docs, Interactive Sandbox & DX Audit", "Interactive API playground and 5-minute quickstart.", "Now", "In_Progress", 4000, 2.5, 0.9, 1.5, 85, "product_manager", None, 15),
            ("Developer Advocacy & Open-Source Launch", "Technical blog series, benchmarks, and HackerNews/GitHub launch.", "Next", "Backlog", 3200, 2.2, 0.8, 1.5, 79, "marketer", "Developer Docs, Interactive Sandbox & DX Audit", 42),
            ("Enterprise SLA & SOC2 Commercial Packaging", "Define enterprise seat licensing, SSO, and dedicated support.", "Later", "Backlog", 2100, 2.6, 0.85, 1.5, 82, "executive", "GitHub Actions & CI/CD Pipeline Gates", 65),
        ],
    }

    blueprint = domain_blueprints.get(domain, [
        (f"{name} Core AI Workflow Engine", f"Build the primary intelligent automation pipeline for {name}.", "Now", "In_Progress", 4400, 3.0, 0.9, 3.0, 95, "developer", None, 20),
        (f"{name} Real-Time Analytics & API Layer", "Scalable REST endpoints, telemetry events, and role-scoped caching.", "Now", "Backlog", 3600, 2.8, 0.85, 2.5, 88, "developer", f"{name} Core AI Workflow Engine", 35),
        (f"{name} Customer Discovery & UX Polish", "Validate user journeys, onboarding friction, and acceptance criteria.", "Now", "In_Progress", 3900, 2.6, 0.9, 1.8, 86, "product_manager", None, 16),
        (f"{name} Go-To-Market & Positioning Launch", "Create launch messaging, competitive battlecards, and waitlist campaign.", "Next", "Backlog", 3100, 2.3, 0.85, 1.5, 80, "marketer", f"{name} Customer Discovery & UX Polish", 45),
        (f"{name} Enterprise Pricing & Board KPI Sign-off", "Approve ARR targets, unit economics, and strategic partnerships.", "Next", "Backlog", 2400, 2.5, 0.8, 1.2, 82, "executive", None, 50),
    ])

    created_features: List[Feature] = []
    assigned_tasks_by_role: Dict[str, List[Dict[str, Any]]] = {
        "product_manager": [],
        "developer": [],
        "marketer": [],
        "executive": [],
    }

    for idx, (title, desc, horizon, status_val, reach, impact, conf, effort, cod, target_role, dep, days_out) in enumerate(blueprint):
        assignee = role_users.get(target_role) or owner
        rice = compute_rice(reach, impact, conf, effort)
        wsjf = compute_wsjf(cod, effort)
        feat = Feature(
            id=str(uuid.uuid4()),
            product_id=product.id,
            title=title,
            description=desc,
            status=status_val,
            horizon=horizon,
            reach=reach,
            impact=impact,
            confidence=conf,
            effort=effort,
            cost_of_delay=cod,
            rice_score=rice,
            wsjf_score=wsjf,
            jira_issue_key=f"AI-{101 + idx}",
            trello_card_id=f"TRL-{201 + idx}",
            assignee_id=assignee.id,
            target_date=date.today() + timedelta(days=days_out),
            dependencies=dep,
        )
        ai_eval = calculate_blended_ai_priority(feat, avg_customer_sentiment=0.45, market_urgency_factor=0.8)
        feat.ai_priority_score = ai_eval["ai_priority_score"]
        feat.ai_recommendation_reason = f"[AI Auto-Assigned to {target_role.replace('_', ' ').title()}] {ai_eval['ai_recommendation_reason']}"
        db.add(feat)
        created_features.append(feat)
        assigned_tasks_by_role[target_role].append({
            "feature_id": feat.id,
            "title": feat.title,
            "horizon": feat.horizon,
            "status": feat.status,
            "ai_priority_score": feat.ai_priority_score,
            "target_date": str(feat.target_date),
            "dependencies": feat.dependencies,
            "assignee_name": assignee.full_name,
            "assignee_email": assignee.email,
            "role": target_role,
        })

    # 2. Auto-draft Competitors & Market Intelligence
    competitor_templates = [
        (
            f"Legacy {target_market} Suite",
            "https://legacy-incumbent.example.com",
            "Enterprise Annual ($99/seat)",
            34.0,
            "Deep enterprise compliance, large existing install base",
            "Slow UI, fragmented workflows, lacks native predictive AI",
            "Workflow Automation + Predictive AI",
            f"Win switching customers with {name}'s zero-config AI automation",
            "Incumbent Displacement",
        ),
        (
            f"Velocity {domain.upper()} Cloud",
            "https://velocity-cloud.example.com",
            "Usage-based ($49/mo)",
            21.5,
            "Fast self-serve onboarding and developer API",
            "Weak executive reporting and no automated task orchestration",
            "API + Basic Dashboards",
            "Differentiate with automated cross-role task assignment & ML forecasting",
            "AI Orchestration",
        ),
        (
            f"Nova {target_market} AI",
            "https://nova-ai.example.com",
            "Freemium + Pro ($29/mo)",
            12.0,
            "Modern UI and aggressive startup pricing",
            "Limited enterprise RBAC and shallow integration ecosystem",
            "Basic NLP Summaries",
            "Capture mid-market teams needing strict RBAC and Jira/Trello sync",
            "Enterprise Governance",
        ),
    ]
    created_competitors: List[MarketData] = []
    for cname, curl, pricing, share, strengths, weaknesses, feats_sup, opp, tag in competitor_templates:
        comp = MarketData(
            id=str(uuid.uuid4()),
            product_id=product.id,
            competitor_name=cname,
            competitor_url=curl,
            pricing_model=pricing,
            market_share_pct=share,
            strengths=strengths,
            weaknesses=weaknesses,
            features_supported=feats_sup,
            opportunity_gap=opp,
            trend_tag=tag,
        )
        db.add(comp)
        created_competitors.append(comp)

    # 3. Auto-generate Customer Feedback & run NLP Sentiment Engine
    feedback_templates = [
        ("Review", "Jordan Patel", "jordan@acme.io", f"{name} is super intuitive and fast! Our team loved the automated roadmap."),
        ("Survey", "Priya Nair", "priya@globalcorp.com", f"Great potential in {name}, though we need Jira sync and clearer pricing tiers."),
        ("Social Media", "Liam O'Connor", "liam@startup.dev", f"Switched to {name} this week — amazing AI insights and clean dashboard!"),
        ("Support Ticket", "Hannah Kim", "hannah@finops.io", f"Exporting large reports in {name} was slow and crashed once on mobile."),
    ]
    created_feedback: List[Feedback] = []
    for ch, cname, cemail, content in feedback_templates:
        score, label, aspect, phrases = analyze_sentiment(content)
        fb = Feedback(
            id=str(uuid.uuid4()),
            product_id=product.id,
            channel=ch,
            customer_name=cname,
            customer_email=cemail,
            content=content,
            sentiment_score=score,
            sentiment_label=label,
            aspect_category=aspect,
            key_phrases=phrases,
        )
        db.add(fb)
        created_feedback.append(fb)

    # 4. Auto-generate 6 months of Historical Sales Metrics & run ML Forecaster
    existing_metrics = db.query(SalesMetric).filter(SalesMetric.product_id == product.id).all()
    if not existing_metrics:
        base_mrr = 28000.0
        base_users = 1800
        for i in range(6):
            m_date = (date.today() - timedelta(days=30 * (5 - i))).replace(day=1)
            mrr = round(base_mrr * (1.11 ** i), 2)
            users_cnt = int(base_users * (1.12 ** i))
            sm = SalesMetric(
                id=str(uuid.uuid4()),
                product_id=product.id,
                metric_date=m_date,
                mrr=mrr,
                arr=round(mrr * 12.0, 2),
                active_users=users_cnt,
                churn_rate=round(max(2.9 - (i * 0.18), 1.4), 2),
                nps_score=round(58.0 + (i * 2.5), 1),
            )
            db.add(sm)
            existing_metrics.append(sm)

    db.commit()
    forecast = train_and_forecast_sales(existing_metrics, forecast_months=6)

    return {
        "product": {
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "stage": product.stage,
            "domain_detected": domain,
        },
        "summary": {
            "features_generated": len(created_features),
            "competitors_generated": len(created_competitors),
            "feedback_analyzed": len(created_feedback),
            "historical_metrics_seeded": len(existing_metrics),
        },
        "assigned_tasks_by_role": assigned_tasks_by_role,
        "forecast_preview": forecast,
        "ai_message": (
            f"OmniAI Brain initialized '{product.name}' ({domain.upper()} profile): "
            f"drafted {len(created_features)} prioritized roadmap tasks assigned across all 4 roles, "
            f"{len(created_competitors)} competitor profiles, {len(created_feedback)} NLP-scored feedback items, "
            f"and a 6-month ML forecast (R² = {forecast['r2_score']})."
        ),
    }


def ask_ai_brain(db: Session, product_id: Optional[str], prompt: str, user: User) -> Dict[str, Any]:
    """
    Inbuilt AI Copilot that inspects live database state for the active product
    and returns structured, actionable answers and recommendations.
    """
    product = (
        db.query(Product).filter(Product.id == product_id).first()
        if product_id
        else db.query(Product).first()
    )
    if not product:
        return {
            "answer": "No active product found. Use the AI Product Architect to create and bootstrap your first product!",
            "recommended_actions": ["Bootstrap a new product with AI Brain"],
            "role_focus": user.role,
        }

    features = db.query(Feature).filter(Feature.product_id == product.id).order_by(Feature.ai_priority_score.desc()).all()
    feedbacks = db.query(Feedback).filter(Feedback.product_id == product.id).all()
    competitors = db.query(MarketData).filter(MarketData.product_id == product.id).all()
    metrics = db.query(SalesMetric).filter(SalesMetric.product_id == product.id).order_by(SalesMetric.metric_date.asc()).all()

    forecast = train_and_forecast_sales(metrics, forecast_months=6)
    avg_sent = round(sum(f.sentiment_score for f in feedbacks) / len(feedbacks), 2) if feedbacks else 0.0
    my_tasks = [f for f in features if f.assignee_id == user.id]

    q = prompt.lower()
    if any(k in q for k in ["task", "assign", "my", "todo", "sprint", "role"]):
        lines = [f"- **{f.title}** ({f.horizon} | AI Score: {f.ai_priority_score} | Due: {f.target_date})" for f in (my_tasks or features[:4])]
        answer = (
            f"For **{product.name}**, you have **{len(my_tasks)}** AI-assigned tasks as **{user.role.replace('_', ' ').title()}**:\n"
            + "\n".join(lines)
        )
    elif any(k in q for k in ["forecast", "revenue", "mrr", "arr", "sales", "predict", "risk"]):
        last_pt = forecast["forecast_points"][-1] if forecast["forecast_points"] else None
        mrr_str = f"${last_pt['predicted_mrr']:,.0f}" if last_pt else "N/A"
        answer = (
            f"**ML Predictive Outlook for {product.name}** ({forecast['model_used']}, R² = {forecast['r2_score']}):\n"
            f"- Historical MoM Growth: **+{forecast['historical_growth_rate_pct']}%**\n"
            f"- 6-Month Projected MRR: **{mrr_str}**\n"
            f"- Risk Alert: {forecast['churn_risk_warning'] or 'Churn within healthy threshold (<3.0%).'}\n"
            f"- AI Takeaway: {forecast['ai_growth_takeaway']}"
        )
    elif any(k in q for k in ["competitor", "market", "swot", "gap", "rival"]):
        comp_lines = [f"- **{c.competitor_name}** ({c.market_share_pct}% share): Gap → {c.opportunity_gap}" for c in competitors[:3]]
        answer = f"**Competitive Intelligence for {product.name}** ({len(competitors)} tracked):\n" + ("\n".join(comp_lines) or "No competitors tracked yet.")
    elif any(k in q for k in ["sentiment", "feedback", "customer", "pain", "nlp"]):
        neg = [f for f in feedbacks if f.sentiment_label == "Negative"]
        answer = (
            f"**NLP Customer Sentiment for {product.name}** ({len(feedbacks)} items, Avg Polarity: **{avg_sent}**):\n"
            f"- Negative / Pain Points: **{len(neg)}**\n"
            + ("\n".join(f"- [{f.aspect_category}] {f.content}" for f in neg[:3]) if neg else "- No critical negative pain points detected.")
        )
    else:
        top_feat = features[0] if features else None
        answer = (
            f"**OmniAI Brain Executive Briefing — {product.name} ({product.stage})**:\n"
            f"- **Roadmap**: {len(features)} prioritized features (Top: *{top_feat.title if top_feat else 'None'}* @ {top_feat.ai_priority_score if top_feat else 0} AI pts).\n"
            f"- **Your Assigned Tasks ({user.role.replace('_', ' ').title()})**: {len(my_tasks)} active items.\n"
            f"- **Customer Sentiment**: Avg polarity **{avg_sent}** across {len(feedbacks)} channels.\n"
            f"- **Market**: {len(competitors)} competitors analyzed.\n"
            f"- **ML Forecast**: {forecast['ai_growth_takeaway']}"
        )

    return {
        "product_id": product.id,
        "product_name": product.name,
        "role_focus": user.role,
        "answer": answer,
        "recommended_actions": [
            f"Review {len(my_tasks)} tasks assigned to {user.role.replace('_', ' ')}",
            "Run AI Prioritization on /roadmap to refresh RICE + sentiment weights",
            "Export automated CSV/JSON report from /analytics",
        ],
    }
