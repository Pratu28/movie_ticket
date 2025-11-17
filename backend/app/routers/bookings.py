from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import schemas, models
from app.database import get_db
from datetime import datetime

router = APIRouter(prefix="/bookings", tags=["Bookings"])

# ✅ Create a new booking (check seat availability per movie)
@router.post("/", response_model=schemas.BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking(booking: schemas.BookingCreate, db: Session = Depends(get_db)):
    # 🟣 Validate movie exists
    movie = db.query(models.Movie).filter(models.Movie.id == booking.movie_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")

    # 🟣 Check if seat already booked for this movie
    existing_booking = (
        db.query(models.Booking)
        .filter(
            models.Booking.movie_id == booking.movie_id,
            models.Booking.seat_id == booking.seat_id
        )
        .first()
    )

    if existing_booking:
        raise HTTPException(status_code=400, detail=f"Seat {booking.seat_id} is already booked.")

    # 🟣 Create new booking
    try:
        new_booking = models.Booking(
            user_id=booking.user_id,
            movie_id=booking.movie_id,
            seat_id=booking.seat_id,
            status=booking.status,
            created_at=datetime.utcnow()
        )
        db.add(new_booking)
        db.commit()
        db.refresh(new_booking)
        return new_booking

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create booking: {str(e)}")


# ✅ Get all bookings (admin)
@router.get("/", response_model=list[schemas.BookingResponse])
def get_all_bookings(db: Session = Depends(get_db)):
    return db.query(models.Booking).all()


# ✅ Get bookings for a specific user
@router.get("/user/{user_id}", response_model=list[schemas.BookingResponse])
def get_user_bookings(user_id: int, db: Session = Depends(get_db)):
    bookings = db.query(models.Booking).filter(models.Booking.user_id == user_id).all()
    return bookings


# ✅ Existing showtime-based seat route (keep as is)
@router.get("/{showtime_id}/booked-seats", response_model=list[str])
def get_booked_seats(showtime_id: int, db: Session = Depends(get_db)):
    bookings = db.query(models.Booking).filter(models.Booking.showtime_id == showtime_id).all()
    booked = [b.seat_id for b in bookings if b.seat_id]
    return booked


# ✅ NEW: Get booked seats by movie_id (for your frontend)
@router.get("/movie/{movie_id}/booked-seats", response_model=list[str])
def get_booked_seats_by_movie(movie_id: int, db: Session = Depends(get_db)):
    """
    Returns all booked seat IDs for a given movie.
    This route is used by the React frontend.
    """
    bookings = db.query(models.Booking).filter(models.Booking.movie_id == movie_id).all()
    booked = [b.seat_id for b in bookings if b.seat_id]
    return booked


# ✅ ADDITIONAL fallback route (showtime_id or fallback to movie_id)
@router.get("/fallback/{showtime_id}/booked-seats", response_model=list[str])
def get_booked_seats_fallback(showtime_id: int, db: Session = Depends(get_db)):
    """
    First tries to fetch booked seats by showtime_id.
    If no results found, falls back to movie_id (same id value).
    """
    # Try showtime first
    bookings = db.query(models.Booking).filter(models.Booking.showtime_id == showtime_id).all()

    # Fallback if empty
    if not bookings:
        bookings = db.query(models.Booking).filter(models.Booking.movie_id == showtime_id).all()

    booked = [b.seat_id for b in bookings if b.seat_id]
    return booked
