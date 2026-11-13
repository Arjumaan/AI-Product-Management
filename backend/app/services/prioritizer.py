from typing import List, Dict, Any

def compute_rice(reach: float, impact: float, confidence: float, effort: float) -> float:
    """RICE = (Reach * Impact * Confidence) / Effort"""
    safe_effort = max(effort, 0.25)
    return round((reach * impact * confidence) / safe_effort, 2)

def compute_wsjf(cost_of_delay: float, effort: float) -> float:
    """WSJF = Cost of Delay / Job Size (Effort)"""
    safe_effort = max(effort, 0.25)
    return round(cost_of_delay / safe_effort, 2)

def calculate_blended_ai_priority(
    feature: Any,
    avg_customer_sentiment: float = 0.5,
    market_urgency_factor: float = 0.7,
    weight_rice: float = 0.5,
    weight_feedback: float = 0.3,
    weight_market: float = 0.2
) -> Dict[str, Any]:
    """
    Computes an AI-driven composite score (0-100 scale) integrating:
    - RICE score (normalized against typical 2500 cap)
    - Customer sentiment urgency (higher urgency if related feedback is negative/pain point)
    - Competitive market opportunity factor
    """
    rice = compute_rice(feature.reach, feature.impact, feature.confidence, feature.effort)
    wsjf = compute_wsjf(feature.cost_of_delay, feature.effort)
    
    # Normalize RICE into 0-100 scale
    norm_rice = min(max((rice / 20.0), 10.0), 100.0)
    
    # Negative customer sentiment creates high resolution urgency (1.0 - sentiment)
    # If sentiment is -0.5, urgency is 1.5 -> scaled to 100
    sentiment_urgency = (1.0 - (avg_customer_sentiment / 2.0)) * 70.0
    sentiment_urgency = min(max(sentiment_urgency, 20.0), 100.0)
    
    market_score = market_urgency_factor * 100.0
    
    blended = (norm_rice * weight_rice) + (sentiment_urgency * weight_feedback) + (market_score * weight_market)
    final_score = round(min(max(blended, 10.0), 99.5), 1)
    
    # AI generated rationale
    if final_score >= 85.0:
        reason = f"High priority quick-win: Strong reach ({int(feature.reach)}) with high impact and pressing customer demand."
    elif final_score >= 70.0:
        reason = f"Solid strategic initiative: Fills valuable competitive gap with moderate dev effort ({feature.effort} sprints)."
    else:
        reason = f"Low immediacy: High effort relative to reach or lower customer sentiment urgency at this stage."
        
    return {
        "rice_score": rice,
        "wsjf_score": wsjf,
        "ai_priority_score": final_score,
        "ai_recommendation_reason": reason
    }
