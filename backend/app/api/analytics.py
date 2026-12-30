import csv
import io
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.analytics import SalesMetric
from app.models.product import Product
from app.schemas.analytics import (
    SalesMetricResponse, ForecastResponse, ExecutiveSummaryResponse
)
from app.services.ml_forecaster import train_and_forecast_sales
from app.api.deps import get_current_user

router = APIRouter(prefix="/analytics", tags=["Sales & Predictive Analytics"])

@router.get("/metrics", response_model=List[SalesMetricResponse])
def get_historical_metrics(product_id: Optional[str] = None, db: Session = Depends(get_db)):
    """Retrieves chronological sales and growth performance metrics."""
    query = db.query(SalesMetric)
    if product_id:
        query = query.filter(SalesMetric.product_id == product_id)
    return query.order_by(SalesMetric.metric_date.asc()).all()

@router.get("/forecast", response_model=ForecastResponse)
def get_predictive_forecast(
    product_id: Optional[str] = None,
    months: int = 6,
    db: Session = Depends(get_db)
):
    """
    Executes Scikit-Learn time-series regression on historical revenue and active users,
    generating 6-month forward projections with 95% confidence intervals and churn risk assessment.
    """
    query = db.query(SalesMetric)
    if product_id:
        query = query.filter(SalesMetric.product_id == product_id)
    metrics = query.order_by(SalesMetric.metric_date.asc()).all()
    
    result = train_and_forecast_sales(metrics, forecast_months=months)
    return ForecastResponse(
        product_id=product_id or (metrics[0].product_id if metrics else "all"),
        model_used=result["model_used"],
        historical_growth_rate_pct=result["historical_growth_rate_pct"],
        r2_score=result["r2_score"],
        forecast_points=result["forecast_points"],
        churn_risk_warning=result["churn_risk_warning"],
        ai_growth_takeaway=result["ai_growth_takeaway"]
    )

@router.get("/executive-summary", response_model=ExecutiveSummaryResponse)
def get_executive_summary(product_id: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Generates high-level executive report synthesizing ARR, MRR, user velocity,
    NPS, churn, and AI strategic risk/opportunity items.
    """
    query = db.query(SalesMetric)
    if product_id:
        query = query.filter(SalesMetric.product_id == product_id)
    metrics = query.order_by(SalesMetric.metric_date.asc()).all()
    
    prod = None
    if product_id:
        prod = db.query(Product).filter(Product.id == product_id).first()
        
    prod_name = prod.name if prod else "Portfolio Consolidated"
    
    if not metrics:
        return ExecutiveSummaryResponse(
            product_name=prod_name,
            current_arr=0.0,
            current_mrr=0.0,
            active_users=0,
            net_promoter_score=50.0,
            churn_rate=0.0,
            growth_mom_pct=0.0,
            top_risks=["No historical data recorded yet"],
            top_opportunities=["Launch first customer feedback intake pilot"],
            quarterly_verdict="Initialization Phase"
        )
        
    latest = metrics[-1]
    prev = metrics[-2] if len(metrics) > 1 else latest
    mom_growth = round(((latest.mrr - prev.mrr) / max(prev.mrr, 1.0)) * 100.0, 1)
    
    risks = [
        "Jira integration sync latency spike observed on peak Monday mornings",
        "Mid-market tier pricing resistance reported in recent customer feedback"
    ]
    if latest.churn_rate > 2.5:
        risks.append(f"Elevated churn rate ({latest.churn_rate}%) requires customer success intervention")
        
    opportunities = [
        "Accelerate rollout of automated churn early warning webhook (AIP-103)",
        "Leverage 72+ Net Promoter Score to launch enterprise referral incentive program",
        "Target customers switching away from complex legacy competitors (Aha! & ProductBoard)"
    ]
    
    verdict = "Accelerating Growth: Product portfolio is operating on healthy unit economics with expanding gross retention."
    
    return ExecutiveSummaryResponse(
        product_name=prod_name,
        current_arr=latest.arr,
        current_mrr=latest.mrr,
        active_users=latest.active_users,
        net_promoter_score=latest.nps_score,
        churn_rate=latest.churn_rate,
        growth_mom_pct=mom_growth,
        top_risks=risks,
        top_opportunities=opportunities,
        quarterly_verdict=verdict
    )

@router.get("/report")
def export_automated_report(
    product_id: Optional[str] = None,
    format: str = "json",
    months: int = 6,
    db: Session = Depends(get_db)
):
    """
    Generates an automated product performance & predictive analytics report
    in JSON or downloadable CSV format.
    """
    summary = get_executive_summary(product_id=product_id, db=db)
    forecast = get_predictive_forecast(product_id=product_id, months=months, db=db)
    metrics = get_historical_metrics(product_id=product_id, db=db)

    if format.lower() == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Section", "Period / Metric", "Value", "Lower Bound", "Upper Bound", "Notes"])
        writer.writerow(["Summary", "Product", summary.product_name, "", "", summary.quarterly_verdict])
        writer.writerow(["Summary", "Current ARR", f"${summary.current_arr:,.2f}", "", "", ""])
        writer.writerow(["Summary", "Current MRR", f"${summary.current_mrr:,.2f}", "", "", f"MoM Growth: {summary.growth_mom_pct}%"])
        writer.writerow(["Summary", "Active Users", summary.active_users, "", "", f"NPS: {summary.net_promoter_score}"])
        writer.writerow(["Summary", "Churn Rate (%)", summary.churn_rate, "", "", ""])
        for m in metrics:
            writer.writerow(["Historical", str(m.metric_date), f"${m.mrr:,.2f}", "", "", f"Users: {m.active_users}, Churn: {m.churn_rate}%"])
        for fp in forecast.forecast_points:
            writer.writerow(["ML Forecast", fp.month_label, f"${fp.predicted_mrr:,.2f}", f"${fp.lower_bound:,.2f}", f"${fp.upper_bound:,.2f}", f"Predicted Users: {fp.predicted_active_users}"])
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=omniai-report-{product_id or 'portfolio'}.csv"}
        )

    return {
        "report_title": f"OmniAI Automated Product Report - {summary.product_name}",
        "executive_summary": summary,
        "predictive_forecast": forecast,
        "historical_records_count": len(metrics)
    }
