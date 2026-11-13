import uuid
from datetime import datetime, date, timedelta
from app.database import SessionLocal, engine, Base
from app.models import (
    User, Product, ProductMember, Feature,
    Feedback, MarketData, SalesMetric, IntegrationConfig
)
from app.services.auth_service import hash_password

def seed_database():
    print("Resetting and creating all database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        print("Seeding Users with all 4 enterprise roles...")
        # 1. Product Manager
        pm = User(
            id=str(uuid.uuid4()),
            email="pm@aiproduct.io",
            hashed_password=hash_password("password123"),
            full_name="Sarah Chen",
            role="product_manager",
            is_verified=True,
            avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
        )
        # 2. Developer / Tech Lead
        dev = User(
            id=str(uuid.uuid4()),
            email="dev@aiproduct.io",
            hashed_password=hash_password("password123"),
            full_name="Alex Rivera",
            role="developer",
            is_verified=True,
            avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
        )
        # 3. Marketer
        marketer = User(
            id=str(uuid.uuid4()),
            email="marketer@aiproduct.io",
            hashed_password=hash_password("password123"),
            full_name="Elena Rostova",
            role="marketer",
            is_verified=True,
            avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
        )
        # 4. Executive
        executive = User(
            id=str(uuid.uuid4()),
            email="exec@aiproduct.io",
            hashed_password=hash_password("password123"),
            full_name="Marcus Vance",
            role="executive",
            is_verified=True,
            avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
        )
        # 5. Unverified user for testing email verification flow
        unverified = User(
            id=str(uuid.uuid4()),
            email="unverified@aiproduct.io",
            hashed_password=hash_password("password123"),
            full_name="Jordan Reed",
            role="developer",
            is_verified=False,
            verification_token="verify-test-token-7788",
            avatar_url="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
        )

        db.add_all([pm, dev, marketer, executive, unverified])
        db.commit()

        print("Seeding Products across lifecycle stages...")
        p1 = Product(
            id=str(uuid.uuid4()),
            name="AI Pulse: Customer Feedback Intelligence",
            description="Autonomous NLP sentiment classifier, theme extractor, and real-time customer feedback aggregation engine.",
            stage="Launch",
            target_launch_date=datetime.utcnow() + timedelta(days=30),
            owner_id=pm.id
        )
        p2 = Product(
            id=str(uuid.uuid4()),
            name="OmniRoadmap: Predictive Portfolio Engine",
            description="Algorithmic feature prioritization engine combining RICE, WSJF, and bi-directional Jira/Trello synchronizer.",
            stage="Development",
            target_launch_date=datetime.utcnow() + timedelta(days=90),
            owner_id=pm.id
        )
        p3 = Product(
            id=str(uuid.uuid4()),
            name="Synthetix Market Radar",
            description="Competitive intelligence harvester with automated SWOT generation and market gap discovery.",
            stage="Discovery",
            target_launch_date=datetime.utcnow() + timedelta(days=180),
            owner_id=pm.id
        )

        db.add_all([p1, p2, p3])
        db.commit()

        print("Seeding Product Features with RICE/WSJF & AI scores...")
        features_data = [
            {
                "product_id": p1.id,
                "title": "Real-time Multi-Channel NLP Sentiment Engine",
                "description": "Ingest customer feedback from Zendesk, App Store, and G2 with instant sentiment polarity classification.",
                "status": "Done",
                "horizon": "Now",
                "reach": 2500.0,
                "impact": 3.0,
                "confidence": 1.0,
                "effort": 2.0,
                "cost_of_delay": 8.0,
                "jira_issue_key": "AIP-101",
                "trello_card_id": "tr-card-001",
                "assignee_id": dev.id,
                "ai_priority_score": 96.5,
                "ai_recommendation_reason": "Top customer demand (+42% requests) with highest ARR unlock potential."
            },
            {
                "product_id": p1.id,
                "title": "Aspect-Based Feedback Tagging (UI/UX, Performance, Pricing)",
                "description": "Categorize customer complaints and praise automatically into actionable squad buckets.",
                "status": "In_Progress",
                "horizon": "Now",
                "reach": 1800.0,
                "impact": 2.0,
                "confidence": 0.8,
                "effort": 1.5,
                "cost_of_delay": 6.5,
                "jira_issue_key": "AIP-102",
                "trello_card_id": "tr-card-002",
                "assignee_id": dev.id,
                "ai_priority_score": 88.0,
                "ai_recommendation_reason": "Directly reduces triage time by 75% for engineering leads."
            },
            {
                "product_id": p1.id,
                "title": "Automated Churn Early Warning Alerts",
                "description": "Trigger webhook alerts when key account sentiment drops below -0.40 over a 14-day rolling window.",
                "status": "Ready",
                "horizon": "Now",
                "reach": 1200.0,
                "impact": 3.0,
                "confidence": 0.8,
                "effort": 1.5,
                "cost_of_delay": 9.0,
                "jira_issue_key": "AIP-103",
                "trello_card_id": "tr-card-003",
                "assignee_id": dev.id,
                "ai_priority_score": 92.4,
                "ai_recommendation_reason": "Projected to save $14,000 in monthly churned revenue."
            },
            {
                "product_id": p2.id,
                "title": "Bi-directional Atlassian Jira Cloud Sync",
                "description": "Two-way live synchronization of epics, sprint tasks, and status changes with Jira Cloud REST API.",
                "status": "In_Progress",
                "horizon": "Now",
                "reach": 3000.0,
                "impact": 3.0,
                "confidence": 0.9,
                "effort": 2.5,
                "cost_of_delay": 9.5,
                "jira_issue_key": "OMNI-201",
                "trello_card_id": "tr-card-004",
                "assignee_id": dev.id,
                "ai_priority_score": 94.0,
                "ai_recommendation_reason": "Critical adoption blocker for enterprise dev teams."
            },
            {
                "product_id": p2.id,
                "title": "Interactive 2D Value vs. Effort Prioritization Matrix",
                "description": "Visual drag-and-drop quadrant plotting features by customer value vs engineering effort.",
                "status": "Ready",
                "horizon": "Next",
                "reach": 1400.0,
                "impact": 2.0,
                "confidence": 0.8,
                "effort": 1.5,
                "cost_of_delay": 5.0,
                "jira_issue_key": "OMNI-202",
                "trello_card_id": "tr-card-005",
                "assignee_id": dev.id,
                "ai_priority_score": 79.5,
                "ai_recommendation_reason": "Enhances executive steering meetings and alignment."
            },
            {
                "product_id": p2.id,
                "title": "Trello Board & Card Kanban Two-Way Connector",
                "description": "Sync roadmap initiatives directly into team Trello boards with live status reflection.",
                "status": "Backlog",
                "horizon": "Next",
                "reach": 900.0,
                "impact": 1.5,
                "confidence": 0.8,
                "effort": 1.5,
                "cost_of_delay": 4.0,
                "jira_issue_key": "OMNI-203",
                "trello_card_id": "tr-card-006",
                "assignee_id": dev.id,
                "ai_priority_score": 68.0,
                "ai_recommendation_reason": "Expands integration coverage to non-Jira lightweight squads."
            },
            {
                "product_id": p3.id,
                "title": "Automated Competitor Pricing & Feature Scraper",
                "description": "Real-time tracking of competitive pricing tiers, packaged quotas, and newly shipped features.",
                "status": "In_Analysis",
                "horizon": "Now",
                "reach": 800.0,
                "impact": 2.0,
                "confidence": 0.7,
                "effort": 2.0,
                "cost_of_delay": 6.0,
                "jira_issue_key": "SYN-301",
                "trello_card_id": "tr-card-007",
                "assignee_id": dev.id,
                "ai_priority_score": 75.0,
                "ai_recommendation_reason": "Surfaces immediate positioning gaps before enterprise renewals."
            },
            {
                "product_id": p3.id,
                "title": "AI SWOT Generator & Opportunity Gap Matrix",
                "description": "Synthesize market threats, emerging market signals, and internal strengths into executive slide summaries.",
                "status": "Backlog",
                "horizon": "Later",
                "reach": 600.0,
                "impact": 2.5,
                "confidence": 0.6,
                "effort": 2.5,
                "cost_of_delay": 5.5,
                "jira_issue_key": "SYN-302",
                "trello_card_id": "tr-card-008",
                "assignee_id": dev.id,
                "ai_priority_score": 64.0,
                "ai_recommendation_reason": "High strategic value for Q3 product roadmap refreshes."
            }
        ]

        for f_data in features_data:
            # Calculate RICE: (Reach * Impact * Confidence) / Effort
            rice = (f_data["reach"] * f_data["impact"] * f_data["confidence"]) / max(f_data["effort"], 0.1)
            # Calculate WSJF: Cost of Delay / Effort
            wsjf = f_data["cost_of_delay"] / max(f_data["effort"], 0.1)

            feature = Feature(
                id=str(uuid.uuid4()),
                product_id=f_data["product_id"],
                title=f_data["title"],
                description=f_data["description"],
                status=f_data["status"],
                horizon=f_data["horizon"],
                reach=f_data["reach"],
                impact=f_data["impact"],
                confidence=f_data["confidence"],
                effort=f_data["effort"],
                rice_score=round(rice, 2),
                cost_of_delay=f_data["cost_of_delay"],
                wsjf_score=round(wsjf, 2),
                ai_priority_score=f_data["ai_priority_score"],
                ai_recommendation_reason=f_data["ai_recommendation_reason"],
                jira_issue_key=f_data["jira_issue_key"],
                trello_card_id=f_data["trello_card_id"],
                assignee_id=f_data["assignee_id"],
                target_date=datetime.utcnow() + timedelta(days=60)
            )
            db.add(feature)

        db.commit()

        print("Seeding Customer Feedback entries with varied sentiment...")
        feedback_samples = [
            (p1.id, "Review", "Daniel Thorne", "daniel@cloudmetrics.com", 
             "The automated sentiment analysis completely changed how we prioritize our quarterly sprint backlog! Saved us 15 hours a week.", 
             0.88, "Positive", "Feature Request", "automated sentiment, sprint backlog, saved hours"),
            (p1.id, "Survey", "Lisa Patel", "lisa@finscale.io", 
             "Exporting customer reports is super fast, but I wish we could filter by specific enterprise tiers in the main dashboard view.", 
             0.45, "Positive", "UI/UX", "exporting reports, filter enterprise tiers, dashboard"),
            (p1.id, "Helpdesk", "Kevin Vance", "kvance@retailtech.com", 
             "We had a brief lag syncing 5,000 feedback items from Zendesk during peak hours on Monday morning.", 
             -0.35, "Negative", "Performance", "lag syncing, peak hours, Zendesk"),
            (p1.id, "Social", "Devon Miles", "devon@creativestack.co", 
             "The neomorphic interface looks stunning and so clean! Love the soft tactile buttons and ocean blue contrast.", 
             0.92, "Positive", "UI/UX", "neomorphic interface, tactile buttons, ocean blue"),
            (p1.id, "Review", "Samantha Cruz", "scruz@enterprisesoft.com", 
             "Annual pricing is slightly steep for early-stage seed teams with fewer than 5 product managers.", 
             -0.42, "Negative", "Pricing", "annual pricing steep, seed teams, product managers"),
            (p1.id, "Survey", "Marcus Brody", "marcus@datalink.org", 
             "The predictive churn warning triggered on Friday and our CS team saved an $80k renewal. Absolutely invaluable.", 
             0.95, "Positive", "Feature Request", "predictive churn warning, saved renewal, invaluable"),
            (p1.id, "Helpdesk", "Rachel Green", "rachel@growthhub.net", 
             "Found a small visual glitch where the aspect category badge overflowed on tablet screen sizes.", 
             -0.28, "Negative", "Bug", "visual glitch, aspect category, tablet screen"),
            (p2.id, "Review", "Tom Hiddleston", "tom@agilevelocity.io", 
             "Connecting to our Jira Cloud instance took less than 2 minutes. The epic mapping works seamlessly.", 
             0.84, "Positive", "Feature Request", "Jira Cloud, epic mapping, seamless"),
            (p2.id, "Social", "Chloe Bennett", "chloe@techstart.io", 
             "The RICE slider makes roadmap planning sessions with stakeholders actually fun and objective.", 
             0.78, "Positive", "UI/UX", "RICE slider, roadmap planning, stakeholder alignment"),
            (p2.id, "Helpdesk", "Liam Foster", "liam@finops.co", 
             "Need support for custom Jira issue types like 'Spike' and 'Enabler' in addition to standard Stories and Bugs.", 
             0.10, "Neutral", "Feature Request", "custom Jira issue types, Spike, Enabler"),
            (p3.id, "Review", "Jessica Alba", "jess@ventureops.com", 
             "Competitor feature tracking alerted us that Competitor B slashed their pricing model by 20%. Allowed us to counter-offer immediately.", 
             0.89, "Positive", "Performance", "competitor tracking, pricing model, counter offer")
        ]

        for p_id, channel, cust, email, content, score, label, aspect, phrases in feedback_samples:
            fb = Feedback(
                id=str(uuid.uuid4()),
                product_id=p_id,
                channel=channel,
                customer_name=cust,
                customer_email=email,
                content=content,
                sentiment_score=score,
                sentiment_label=label,
                aspect_category=aspect,
                key_phrases=phrases,
                created_at=datetime.utcnow() - timedelta(days=len(phrases) % 15)
            )
            db.add(fb)

        db.commit()

        print("Seeding Competitor Market Data...")
        market_data_entries = [
            MarketData(
                id=str(uuid.uuid4()),
                product_id=p1.id,
                competitor_name="ProductBoard",
                competitor_url="https://productboard.com",
                pricing_model="$60 / user / month",
                market_share_pct=28.5,
                strengths="Strong enterprise brand awareness, comprehensive integrations library, mature customer portals.",
                weaknesses="Complex cluttered interface, lacks automated ML predictive sales forecasting, expensive per seat.",
                features_supported='["Roadmaps", "Jira Sync", "Customer Insights", "Feature Voting"]',
                opportunity_gap="Provide autonomous NLP sentiment categorization and built-in ML revenue impact predictions.",
                trend_tag="AI-Powered Triage"
            ),
            MarketData(
                id=str(uuid.uuid4()),
                product_id=p1.id,
                competitor_name="Aha! Labs",
                competitor_url="https://aha.io",
                pricing_model="$74 / user / month",
                market_share_pct=24.0,
                strengths="Deep strategy frameworks, robust release management, extensive customization options.",
                weaknesses="Outdated legacy UI, steep learning curve for non-technical stakeholders, sluggish loading times.",
                features_supported='["Strategy Roadmaps", "Release Management", "Idea Portals", "Analytics"]',
                opportunity_gap="Lightweight white neomorphic interface with instantaneous zero-lag responsive design.",
                trend_tag="Tactile Minimalist UX"
            ),
            MarketData(
                id=str(uuid.uuid4()),
                product_id=p1.id,
                competitor_name="Craft.io",
                competitor_url="https://craft.io",
                pricing_model="$39 / user / month",
                market_share_pct=11.5,
                strengths="Clean RICE/WSJF prioritization engine, good Jira alignment, mid-market friendly pricing.",
                weaknesses="No automated competitive intelligence harvesting, minimal customer sentiment analysis.",
                features_supported='["Prioritization", "Roadmaps", "Capacity Planning", "Jira Integration"]',
                opportunity_gap="Integrate automated market benchmarking and real-time competitor price monitoring.",
                trend_tag="Continuous Intelligence"
            )
        ]
        db.add_all(market_data_entries)
        db.commit()

        print("Seeding 12 Months of Historical Sales Metrics...")
        base_date = date.today().replace(day=1) - timedelta(days=365)
        mrr_base = 28000.0
        users_base = 1200
        churn_base = 3.4
        nps_base = 52.0

        for m in range(12):
            metric_date = (base_date + timedelta(days=m * 30)).replace(day=1)
            # Simulated steady enterprise growth trajectory
            growth_factor = 1.0 + (m * 0.08)
            curr_mrr = round(mrr_base * growth_factor + (m * 1200), 2)
            curr_arr = round(curr_mrr * 12, 2)
            curr_users = int(users_base * growth_factor + (m * 280))
            curr_churn = max(round(churn_base - (m * 0.14), 2), 1.2)
            curr_nps = min(round(nps_base + (m * 1.8), 1), 74.0)

            metric = SalesMetric(
                id=str(uuid.uuid4()),
                product_id=p1.id,
                metric_date=metric_date,
                mrr=curr_mrr,
                arr=curr_arr,
                active_users=curr_users,
                new_customers=int(45 + (m * 8)),
                churn_rate=curr_churn,
                nps_score=curr_nps
            )
            db.add(metric)

        db.commit()

        print("Seeding Jira and Trello Integration Configurations...")
        jira_cfg = IntegrationConfig(
            id=str(uuid.uuid4()),
            product_id=p1.id,
            provider="JIRA",
            base_url="https://aiproduct-demo.atlassian.net",
            api_key=None,
            api_token="demo-atlassian-api-token-xyz987",
            user_email="pm@aiproduct.io",
            target_project_key="AIP",
            sync_active=True,
            last_sync_status="Connected & Synchronized",
            last_synced_at=datetime.utcnow() - timedelta(hours=2)
        )
        trello_cfg = IntegrationConfig(
            id=str(uuid.uuid4()),
            product_id=p1.id,
            provider="TRELLO",
            base_url="https://api.trello.com/1",
            api_key="demo-trello-api-key-4455",
            api_token="demo-trello-token-6677",
            target_board_id="board-omni-roadmap-alpha",
            sync_active=True,
            last_sync_status="Connected & Synchronized",
            last_synced_at=datetime.utcnow() - timedelta(hours=4)
        )
        db.add_all([jira_cfg, trello_cfg])
        db.commit()

        print("Database seed completed successfully with all enterprise assets!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
