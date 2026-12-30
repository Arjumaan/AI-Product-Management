import os
from typing import List, Optional
from pydantic_settings import BaseSettings

_DEFAULT_DB = (
    "sqlite:////tmp/ai_product_management.db"
    if os.environ.get("VERCEL")
    else "sqlite:///./ai_product_management.db"
)

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Product Management API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    SECRET_KEY: str = "supersecretkey-for-jwt-token-signing-ai-product-management-platform-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # SQLite default for local zero-config execution; postgresql ready
    DATABASE_URL: str = _DEFAULT_DB
    
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001"
    ]
    
    # Optional Cloud AI API Keys (Hybrid AI Engine falls back gracefully to internal ML models)
    GEMINI_API_KEY: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None
    
    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
