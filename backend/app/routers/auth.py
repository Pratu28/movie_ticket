from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas, utils
from app.config import send_otp_email

router = APIRouter(prefix="/auth", tags=["Authentication"])

# -------------------------------
# Signup → send OTP
# -------------------------------
@router.post("/signup", response_model=schemas.UserInfo, status_code=status.HTTP_201_CREATED)
def signup(user: schemas.UserCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = utils.hash_password(user.password)
    otp_code = utils.generate_otp()
    otp_expiry = datetime.utcnow() + timedelta(minutes=5)

    new_user = models.User(
        name=user.name,
        email=user.email,
        phone=user.phone,
        password=hashed_password,
        otp_verified=False,
        otp=otp_code,
        otp_expires_at=otp_expiry
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    background_tasks.add_task(send_otp_email, new_user.email, otp_code)

    return schemas.UserInfo(
        id=new_user.id,
        email=new_user.email,
        username=new_user.name,
        is_admin=new_user.is_admin
    )

# -------------------------------
# Verify OTP → return JWT + user info
# -------------------------------
@router.post("/verify-otp", response_model=schemas.TokenResponse)
def verify_otp(data: schemas.OTPVerify, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.otp != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    if not user.otp_expires_at or user.otp_expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP expired")

    user.otp_verified = True
    user.otp = None
    user.otp_expires_at = None
    db.commit()
    db.refresh(user)

    access_token = utils.create_access_token({"user_id": user.id})

    return schemas.TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=schemas.UserInfo(
            id=user.id,
            email=user.email,
            username=user.name,
            is_admin=user.is_admin
        )
    )

# -------------------------------
# Login → return JWT + user info
# -------------------------------
@router.post("/login", response_model=schemas.TokenResponse)
def login(data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user or not utils.verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.otp_verified:
        raise HTTPException(status_code=403, detail="User not verified. Please verify OTP before login.")

    access_token = utils.create_access_token({"user_id": user.id})

    return schemas.TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=schemas.UserInfo(
            id=user.id,
            email=user.email,
            username=user.name,
            is_admin=user.is_admin
        )
    )
