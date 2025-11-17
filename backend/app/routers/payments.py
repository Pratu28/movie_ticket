from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import schemas, models
from app.database import get_db

router = APIRouter(prefix="/payments", tags=["Payments"])

@router.post("/", response_model=schemas.PaymentResponse, status_code=status.HTTP_201_CREATED)
def create_payment(p: schemas.PaymentCreate, db: Session = Depends(get_db)):
    booking = db.query(models.Booking).get(p.booking_id)
    if not booking:
        raise HTTPException(404, "Booking not found")
    payment = models.Payment(booking_id=p.booking_id, amount=p.amount, status=p.status)
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment

@router.get("/", response_model=list[schemas.PaymentResponse])
def list_payments(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Payment).offset(skip).limit(limit).all()
