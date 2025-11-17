from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
import razorpay
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/api/payment", tags=["Payment"])

# Razorpay client
razorpay_client = razorpay.Client(
    auth=(os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET"))
)

@router.post("/create-order")
def create_order(request_data: dict):
    amount = request_data.get("amount")
    if not amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Amount is required"
        )
    try:
        # Razorpay expects amount in paise
        order = razorpay_client.order.create({
            "amount": int(float(amount) * 100),
            "currency": "INR",
            "payment_capture": 1
        })
        return {
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "status": order["status"]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Order creation failed: {str(e)}"
        )


@router.post("/verify")
async def verify_payment(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    required_fields = [
        "razorpay_order_id",
        "razorpay_payment_id",
        "razorpay_signature",
        "user_email",
        "movie_id",
        "selected_seats",
        "amount"
    ]
    missing = [f for f in required_fields if f not in data]
    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Missing fields: {', '.join(missing)}"
        )

    # Verify signature
    try:
        razorpay_client.utility.verify_payment_signature({
            "razorpay_order_id": data["razorpay_order_id"],
            "razorpay_payment_id": data["razorpay_payment_id"],
            "razorpay_signature": data["razorpay_signature"],
        })
    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment verification failed"
        )

    # Save booking in DB
    for seat in data["selected_seats"]:
        booking = models.Booking(
            user_email=data["user_email"],
            movie_id=data["movie_id"],
            seat_number=seat,
            amount=data["amount"],
            payment_status="Success"
        )
        db.add(booking)
    db.commit()

    return {
        "message": "Payment verified successfully and seats booked!",
        "booked_seats": data["selected_seats"],
        "payment_id": data["razorpay_payment_id"]
    }
