# app/routers/payment_confirm.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/payment", tags=["Payment Confirm"])

@router.post("/confirm", status_code=status.HTTP_201_CREATED)
def confirm_payment(payment: schemas.PaymentConfirm, db: Session = Depends(get_db)):
    movie = db.query(models.Movie).filter(models.Movie.id == payment.movie_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")

    # Check if any seat already booked
    booked = (
        db.query(models.Seat)
        .filter(models.Seat.show_id == payment.movie_id)
        .filter(models.Seat.seat_number.in_(payment.selected_seats))
        .filter(models.Seat.is_booked == True)
        .all()
    )
    if booked:
        raise HTTPException(status_code=400, detail="Some seats already booked!")

    # Mark seats as booked
    for seat_no in payment.selected_seats:
        seat = (
            db.query(models.Seat)
            .filter(models.Seat.show_id == payment.movie_id, models.Seat.seat_number == seat_no)
            .first()
        )
        if seat:
            seat.is_booked = True
        else:
            new_seat = models.Seat(show_id=payment.movie_id, seat_number=seat_no, is_booked=True)
            db.add(new_seat)

    # Create booking record
    new_booking = models.Booking(
        show_id=payment.movie_id,
        user_id=1,  # replace with authenticated user later
        seats_booked=len(payment.selected_seats),
        total_price=payment.amount,
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    # Add payment record
    new_payment = models.Payment(
        booking_id=new_booking.id,
        amount=payment.amount,
        payment_method="Card",
        status="Success",
    )
    db.add(new_payment)
    db.commit()

    return {
        "message": "Payment successful and seats booked!",
        "movie_id": payment.movie_id,
        "booked_seats": payment.selected_seats,
    }
