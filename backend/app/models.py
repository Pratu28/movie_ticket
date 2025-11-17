from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey
from sqlalchemy.orm import relationship, declarative_base
from datetime import datetime

Base = declarative_base()

# -----------------------------
# 🧍 User Model
# -----------------------------
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    phone = Column(String, nullable=True)
    password = Column(String, nullable=False)
    otp_verified = Column(Boolean, default=False)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    otp = Column(String, nullable=True)
    otp_expires_at = Column(DateTime, nullable=True)

    # ✅ Relationships
    bookings = relationship("Booking", back_populates="user")
    reviews = relationship("Review", back_populates="user")
    payments = relationship("Payment", back_populates="user")  # <-- added payments relationship


# -----------------------------
# 🎭 Theater Model
# -----------------------------
class Theater(Base):
    __tablename__ = "theaters"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    total_screens = Column(Integer, nullable=False)

    showtimes = relationship("Showtime", back_populates="theater")


# -----------------------------
# 🎬 Movie Model
# -----------------------------
class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    duration = Column(Integer, nullable=False)
    genre = Column(String, nullable=False)
    language = Column(String, nullable=True)
    rating = Column(Float, nullable=True)

    release_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    poster_url = Column(String, nullable=True)
    cast = Column("cast", String, nullable=True)
    crew = Column(String, nullable=True)
    summary = Column(String, nullable=True)
    director = Column(String, nullable=True)
    trailer_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    showtimes = relationship("Showtime", back_populates="showtimes") if False else relationship("Showtime", back_populates="movie")  # keep original showtime relationship
    reviews = relationship("Review", back_populates="movie")
    # ✅ Add booking relationship
    bookings = relationship("Booking", back_populates="movie")


# -----------------------------
# 🕒 Showtime Model
# -----------------------------
class Showtime(Base):
    __tablename__ = "showtimes"

    id = Column(Integer, primary_key=True, index=True)
    movie_id = Column(Integer, ForeignKey("movies.id"), nullable=False)
    theater_id = Column(Integer, ForeignKey("theaters.id"), nullable=False)
    start_time = Column(String, nullable=False)
    end_time = Column(String, nullable=False)
    price = Column(Float, nullable=False)

    movie = relationship("Movie", back_populates="showtimes")
    theater = relationship("Theater", back_populates="showtimes")
    bookings = relationship("Booking", back_populates="showtime")
    seats = relationship("Seat", back_populates="showtime")


# -----------------------------
# 💺 Seat Model
# -----------------------------
class Seat(Base):
    __tablename__ = "seats"

    id = Column(Integer, primary_key=True, index=True)
    show_id = Column(Integer, ForeignKey("showtimes.id"), nullable=False)
    seat_number = Column(String, nullable=False)
    is_booked = Column(Boolean, default=False)

    showtime = relationship("Showtime", back_populates="seats")


# -----------------------------
# 🎟️ Booking Model
# -----------------------------
class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    movie_id = Column(Integer, ForeignKey("movies.id"))
    showtime_id = Column(Integer, ForeignKey("showtimes.id"))
    seat_id = Column(String, nullable=False)
    status = Column(String, default="booked")
    created_at = Column(DateTime, default=datetime.utcnow)  # ✅ fixed parenthesis

    # ✅ Relationships added
    user = relationship("User", back_populates="bookings")
    movie = relationship("Movie", back_populates="bookings")
    showtime = relationship("Showtime", back_populates="bookings")
    payments = relationship("Payment", back_populates="booking")


# -----------------------------
# 💳 Payment Model
# -----------------------------
class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    # Link to booking (nullable because we may create an order before booking row exists)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=True)

    # Also store user_id for easier association
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    amount = Column(Float, nullable=False)

    # Razorpay specific fields
    razorpay_order_id = Column(String, unique=True, nullable=False)
    razorpay_payment_id = Column(String, nullable=True)
    razorpay_signature = Column(String, nullable=True)

    payment_method = Column(String, nullable=False, default="razorpay")
    status = Column(String, default="pending")  # pending -> success / failed
    created_at = Column(DateTime, default=datetime.utcnow)

    # relationships
    booking = relationship("Booking", back_populates="payments")
    user = relationship("User", back_populates="payments")


# -----------------------------
# 📝 Review Model
# -----------------------------
class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    movie_id = Column(Integer, ForeignKey("movies.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    movie = relationship("Movie", back_populates="reviews")
    user = relationship("User", back_populates="reviews")
