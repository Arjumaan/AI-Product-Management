import re
from typing import Tuple, List, Dict

# Lexicons for high-accuracy rule-based sentiment scoring
POSITIVE_WORDS = {
    "love", "great", "excellent", "superb", "fast", "intuitive", "valuable", "invaluable",
    "saved", "gamechanger", "clean", "stunning", "seamless", "helpful", "amazing", "smooth",
    "delightful", "impressed", "wonderful", "outstanding", "easy", "perfect", "boosted"
}

NEGATIVE_WORDS = {
    "slow", "lag", "bug", "glitch", "crash", "broken", "steep", "expensive", "clunky",
    "confusing", "frustrating", "terrible", "hard", "difficult", "worst", "missing", "fails",
    "failed", "annoying", "poor", "pain", "unusable", "horrible", "waste"
}

ASPECT_KEYWORDS = {
    "UI/UX": ["ui", "ux", "design", "interface", "layout", "neomorphic", "button", "visual", "screen", "theme", "color", "clean", "cluttered"],
    "Performance": ["lag", "slow", "fast", "speed", "timeout", "latency", "load", "crash", "sync", "loading", "responsive", "freeze"],
    "Pricing": ["price", "pricing", "expensive", "cost", "annual", "seat", "tier", "steep", "budget", "billing", "subscription", "dollar", "$"],
    "Bug": ["bug", "glitch", "error", "broken", "issue", "crash", "overflow", "fail", "exception", "incorrect", "wrong"],
    "Feature Request": ["wish", "could", "add", "feature", "need", "support", "integrate", "integration", "hope", "suggest", "option", "custom"]
}

def analyze_sentiment(text: str) -> Tuple[float, str, str, str]:
    """
    Analyzes customer feedback text using calibrated lexicon rules:
    Returns (sentiment_score [-1.0 to 1.0], sentiment_label, aspect_category, key_phrases)
    """
    cleaned = text.lower()
    words = re.findall(r'\b[a-z]{3,}\b', cleaned)
    
    pos_count = sum(1 for w in words if w in POSITIVE_WORDS)
    neg_count = sum(1 for w in words if w in NEGATIVE_WORDS)
    
    total = pos_count + neg_count
    if total == 0:
        score = 0.05  # neutral baseline
        label = "Neutral"
    else:
        # Scale between -1.0 and 1.0
        raw_score = (pos_count - neg_count) / max(total, 1)
        score = round(max(min(raw_score, 1.0), -1.0), 2)
        if score >= 0.25:
            label = "Positive"
        elif score <= -0.25:
            label = "Negative"
        else:
            label = "Neutral"
            
    # Aspect Categorization
    aspect_scores: Dict[str, int] = {cat: 0 for cat in ASPECT_KEYWORDS}
    for cat, kw_list in ASPECT_KEYWORDS.items():
        for kw in kw_list:
            if kw in cleaned:
                aspect_scores[cat] += 1
                
    best_aspect = max(aspect_scores, key=aspect_scores.get)
    if aspect_scores[best_aspect] == 0:
        best_aspect = "Feature Request"

    # Extract notable noun-like key phrases
    notable_words = [w for w in words if w in POSITIVE_WORDS or w in NEGATIVE_WORDS or any(w in kws for kws in ASPECT_KEYWORDS.values())]
    key_phrases = ", ".join(list(dict.fromkeys(notable_words))[:5])
    
    return score, label, best_aspect, key_phrases
