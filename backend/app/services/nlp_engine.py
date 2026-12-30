import re
from typing import Tuple, List, Dict
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

# Curated product-feedback training corpus for Scikit-Learn TF-IDF + LogisticRegression
_TRAINING_SAMPLES = [
    ("The new release is amazing, intuitive, and extremely fast! We love it.", 1.0),
    ("Seamless integration with Jira and super clean UI, saved our team hours.", 1.0),
    ("Outstanding performance and reliable analytics dashboard, worth every penny.", 1.0),
    ("Great customer support and smooth onboarding experience.", 0.8),
    ("Helpful prioritization features and delightful visual design.", 0.9),
    ("The app crashes every time I export a report, completely broken and unusable.", -1.0),
    ("Extremely slow loading times and constant lag when switching views.", -0.9),
    ("Pricing is way too expensive for small teams and billing is confusing.", -0.8),
    ("Terrible bug in the login screen, failed to save my work and lost data.", -1.0),
    ("Clunky interface, frustrating navigation, and missing basic dark mode.", -0.7),
    ("It works as expected, nothing special yet, waiting for more updates.", 0.0),
    ("Submitted a feature request for Slack notifications and CSV export.", 0.0),
    ("Standard dashboard layout, average speed on larger datasets.", 0.0),
]

_ML_SENTIMENT_PIPELINE = make_pipeline(
    TfidfVectorizer(ngram_range=(1, 2), min_df=1),
    LogisticRegression(C=2.0, max_iter=300)
)
_ML_SENTIMENT_PIPELINE.fit(
    [t for t, _ in _TRAINING_SAMPLES],
    [1 if s > 0.2 else (-1 if s < -0.2 else 0) for _, s in _TRAINING_SAMPLES]
)

STRONG_POSITIVE = {
    "love", "excellent", "superb", "amazing", "wonderful", "outstanding", "perfect",
    "gamechanger", "delightful", "impressed", "fantastic", "brilliant", "flawless"
}

POSITIVE_ROOTS = [
    "good", "nice", "great", "fast", "clean", "smooth", "help", "intuit", "save",
    "stunn", "seaml", "boost", "worth", "valu", "simpl", "power", "reliab", "quick",
    "prompt", "enhanc"
]

STRONG_NEGATIVE = {
    "worst", "terrible", "horrible", "awful", "unusable", "garbage", "trash",
    "disaster", "useless", "hate", "abysmal", "broken"
}

NEGATIVE_ROOTS = [
    "bad", "slow", "lag", "bug", "glitch", "crash", "broke", "break", "fail",
    "error", "steep", "expens", "clunk", "confus", "frustrat", "difficult", "hard",
    "annoy", "poor", "pain", "waste", "freez", "hang", "defect", "flaw", "problem",
    "mess", "drain", "complaint"
]

NEGATORS = {
    "not", "never", "no", "n't", "dont", "doesnt", "didnt", "wont", "hardly", "barely",
    "cannot", "cant"
}

ASPECT_RULES = {
    "Bug": [
        "bug", "bugs", "buggy", "glitch", "crash", "crashes", "crashing", "error",
        "errors", "broken", "broke", "fail", "failed", "failing", "defect", "flaw", "exception"
    ],
    "Performance": [
        "lag", "lags", "lagging", "slow", "slower", "speed", "latency", "timeout",
        "load", "loading", "responsive", "freeze", "freezing", "hang"
    ],
    "Pricing": [
        "price", "pricing", "cost", "expensive", "seat", "tier", "subscription",
        "bill", "billing", "pay", "dollar", "$", "quote"
    ],
    "UI/UX": [
        "ui", "ux", "design", "look", "interface", "layout", "visual", "theme",
        "color", "screen", "button", "menu", "font", "clutter"
    ],
    "Feature Request": [
        "wish", "could add", "please add", "request", "suggest", "missing", "hope",
        "would like", "support for", "dark mode"
    ],
}

def analyze_sentiment(text: str) -> Tuple[float, str, str, str]:
    """
    Analyzes customer feedback text using calibrated lexicon rules and context/negation awareness:
    Returns (sentiment_score [-1.0 to 1.0], sentiment_label, aspect_category, key_phrases)
    """
    cleaned = text.lower()
    words = re.findall(r"\b[a-z']+\b", cleaned)
    
    pos_score = 0.0
    neg_score = 0.0
    
    for i, w in enumerate(words):
        clean_w = w.replace("'", "")
        is_negated = False
        if i > 0 and words[i-1].replace("'", "") in NEGATORS:
            is_negated = True
        elif i > 1 and words[i-2].replace("'", "") in NEGATORS:
            is_negated = True
            
        if clean_w in STRONG_POSITIVE:
            if is_negated:
                neg_score += 1.8
            else:
                pos_score += 1.8
            continue
            
        if clean_w in STRONG_NEGATIVE:
            if is_negated:
                pos_score += 0.8
            else:
                neg_score += 2.0
            continue
            
        matched_pos = any(clean_w.startswith(r) or r in clean_w for r in POSITIVE_ROOTS)
        matched_neg = any(clean_w.startswith(r) or r in clean_w for r in NEGATIVE_ROOTS)
        
        if matched_pos and not matched_neg:
            if is_negated:
                neg_score += 1.4
            else:
                pos_score += 1.0
        elif matched_neg and not matched_pos:
            if is_negated:
                pos_score += 0.6
            else:
                neg_score += 1.3
                
    net = pos_score - neg_score
    total = pos_score + neg_score
    if total == 0:
        lexicon_score = 0.0
    else:
        lexicon_score = max(min(net / total, 1.0), -1.0)

    # Blend with Scikit-Learn TF-IDF + LogisticRegression probability signal
    probs = _ML_SENTIMENT_PIPELINE.predict_proba([text])[0]
    classes = list(_ML_SENTIMENT_PIPELINE.classes_)
    ml_score = 0.0
    for cls, p in zip(classes, probs):
        ml_score += float(cls) * float(p)

    # Weighted ensemble: 70% calibrated negation-aware lexicon + 30% ML TF-IDF classifier
    if total == 0:
        score = round(ml_score * 0.6, 2)
    else:
        score = round(max(min((0.7 * lexicon_score) + (0.3 * ml_score), 1.0), -1.0), 2)

    if score >= 0.2:
        label = "Positive"
    elif score <= -0.2:
        label = "Negative"
    else:
        label = "Neutral"
            
    # Aspect Categorization
    aspect_counts = {cat: 0 for cat in ASPECT_RULES}
    for cat, kws in ASPECT_RULES.items():
        for kw in kws:
            if kw in cleaned:
                aspect_counts[cat] += 1
                
    best_aspect = max(aspect_counts, key=aspect_counts.get)
    if aspect_counts[best_aspect] == 0:
        if label == "Negative":
            best_aspect = "General Quality"
        elif label == "Positive":
            best_aspect = "General Praise"
        else:
            best_aspect = "General Feedback"
            
    # Extract notable key phrases
    notable = [w for w in words if w in STRONG_POSITIVE or w in STRONG_NEGATIVE or any(w.startswith(r) for r in POSITIVE_ROOTS + NEGATIVE_ROOTS)]
    key_phrases = ", ".join(list(dict.fromkeys(notable))[:5]) or "customer feedback"
    
    return score, label, best_aspect, key_phrases
