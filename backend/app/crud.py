from sqlalchemy.orm import Session
from datetime import datetime
from app import models, schemas
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ----------------------
# User CRUD
# ----------------------
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = pwd_context.hash(user.password)
    db_user = models.User(email=user.email, password=hashed_password, full_name=user.full_name)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user or not pwd_context.verify(password, user.password):
        return False
    return user

def create_access_token(user_id: int):
    # For simplicity, return user_id as token
    return {"access_token": str(user_id), "token_type": "bearer"}

# ----------------------
# Movie CRUD
# ----------------------
def get_movies(db: Session):
    return db.query(models.Movie).all()

def get_movie(db: Session, movie_id: int):
    return db.query(models.Movie).filter(models.Movie.id == movie_id).first()

def get_upcoming_movies(db: Session):
    return db.query(models.Movie).filter(models.Movie.upcoming == True).all()

# ----------------------
# Showtime CRUD
# ----------------------
def get_showtimes_for_movie(db: Session, movie_id: int):
    return db.query(models.Showtime).filter(models.Showtime.movie_id == movie_id).all()

def get_seat_availability(db: Session, showtime_id: int):
    showtime = db.query(models.Showtime).filter(models.Showtime.id == showtime_id).first()
    booked_seats = sum([b.seats_booked for b in showtime.bookings])
    available = showtime.total_seats - booked_seats
    return {"showtime_id": showtime_id, "available_seats": available}

# ----------------------
# Booking CRUD
# ----------------------
def create_booking(db: Session, booking: schemas.BookingCreate):
    db_booking = models.Booking(
        user_id=booking.user_id,
        showtime_id=booking.showtime_id,
        seats_booked=booking.seats_booked,
    )
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    return db_booking

def cancel_booking(db: Session, booking_id: int):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if booking:
        db.delete(booking)
        db.commit()

def get_user_bookings(db: Session, user_id: int):
    return db.query(models.Booking).filter(models.Booking.user_id == user_id).all()
