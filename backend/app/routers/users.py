from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from app import schemas, models, utils
from app.database import get_db
from datetime import datetime, timedelta
import random

router = APIRouter(prefix="/users", tags=["Users"])



## Signup and OTP verification endpoints have been removed from users.py.
## Use /auth/signup and /auth/verify-otp instead.


# -------------------------------
# List all Users
# -------------------------------
@router.get("/", response_model=list[schemas.UserOut])
def list_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    users = db.query(models.User).offset(skip).limit(limit).all()
    return users


# -------------------------------
# Get single User by ID
# -------------------------------
@router.get("/{user_id}", response_model=schemas.UserOut)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
