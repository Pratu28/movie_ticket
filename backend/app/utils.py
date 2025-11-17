# app/utils.py
from jose import jwt  # ✅ use jose instead of plain jwt (fixes .encode issue)
import bcrypt
from datetime import datetime, timedelta

# ❗ Replaced pydantic_settings with dotenv-based settings
import os
from dotenv import load_dotenv

import secrets
from typing import Optional
import random

# Load variables from .env
load_dotenv()

# -----------------------------
# Settings
# -----------------------------
class Settings:
    JWT_SECRET: str = os.getenv("JWT_SECRET", "supersecretkey123")  # default if not set
    JWT_ALGORITHM: str = "HS256"
    OTP_LENGTH: int = 6
    OTP_EXPIRE_MINUTES: int = 10  # optional

settings = Settings()

# -----------------------------
# Password Hashing
# -----------------------------
def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    """Verify a password against its hash"""
    return bcrypt.checkpw(password.encode(), hashed.encode())

# -----------------------------
# JWT Tokens
# -----------------------------
def create_access_token(data: dict, expires_minutes: int = 60) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=expires_minutes)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

def decode_access_token(token: str) -> Optional[dict]:
    """Decode JWT token and return payload"""
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    except Exception:
        return None  # broader catch since jose raises JWTError

# -----------------------------
# OTP Generation
# -----------------------------
def generate_otp(length: int = settings.OTP_LENGTH) -> str:
    """Generate a numeric OTP of given length"""
    return ''.join([str(random.randint(0, 9)) for _ in range(length)])
