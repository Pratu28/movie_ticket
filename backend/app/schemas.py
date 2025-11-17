from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List, Union
from datetime import datetime

# -----------------------------
# 🧍 User Schemas
# -----------------------------
class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str | None = None
    password: str


class UserResponse(UserBase):
    id: int
    otp_verified: bool
    is_admin: bool
    created_at: datetime

    class Config:
        orm_mode = True


UserOut = UserResponse


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class OTPVerify(BaseModel):
    email: EmailStr
    otp: str


# -----------------------------
# 🔐 Auth / Token Schemas
# -----------------------------
class UserInfo(BaseModel):
    id: int
    email: str
    username: str  # required
    is_admin: bool

    class Config:
        orm_mode = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserInfo

    class Config:
        orm_mode = True


# -----------------------------
# 🎬 Movie Schemas
# -----------------------------
class MovieBase(BaseModel):
    title: str
    description: Optional[str] = None
    duration: Union[int, str]
    genre: str
    language: Optional[str] = None
    rating: Optional[float] = None
    release_date: Optional[datetime] = None
    poster_url: Optional[str] = None
    cast: Optional[str] = None
    director: Optional[str] = None
    trailer_url: Optional[str] = None

    @validator("release_date", pre=True)
    def parse_release_date(cls, value):
        if not value:
            return None
        if isinstance(value, datetime):
            return value
        if isinstance(value, str):
            value = value.strip()
            try:
                return datetime.fromisoformat(value.replace("Z", "+00:00"))
            except ValueError:
                for fmt in ("%Y-%m-%d", "%Y/%m/%d", "%d-%m-%Y"):
                    try:
                        return datetime.strptime(value, fmt)
                    except ValueError:
                        continue
                raise ValueError("Invalid release_date format.")
        return value


class MovieCreate(MovieBase):
    pass


class MovieResponse(MovieBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True


# -----------------------------
# 🎭 Theater Schemas
# -----------------------------
class TheaterBase(BaseModel):
    name: str
    location: str
    total_screens: int


class TheaterCreate(TheaterBase):
    pass


class TheaterResponse(TheaterBase):
    id: int

    class Config:
        orm_mode = True


# -----------------------------
# 🕒 Showtime Schemas
# -----------------------------
class ShowtimeBase(BaseModel):
    movie_id: int
    theater_id: int
    start_time: str
    end_time: str
    price: float


class ShowtimeCreate(ShowtimeBase):
    pass


class ShowtimeResponse(ShowtimeBase):
    id: int

    class Config:
        orm_mode = True


# -----------------------------
# 💺 Seat Schemas
# -----------------------------
class SeatBase(BaseModel):
    show_id: int
    seat_number: str


class SeatCreate(SeatBase):
    pass


class SeatResponse(SeatBase):
    id: int
    is_booked: bool

    class Config:
        orm_mode = True


# -----------------------------
# 🎟️ Booking Schemas
# -----------------------------
class BookingBase(BaseModel):
    user_id: int
    movie_id: int
    seat_id: str
    status: str
    showtime_id: Optional[int] = None
    created_at: Optional[datetime] = None


class BookingCreate(BookingBase):
    pass


class BookingResponse(BookingBase):
    id: int

    class Config:
        orm_mode = True


# -----------------------------
# 💳 Payment Schemas
# -----------------------------
class PaymentBase(BaseModel):
    booking_id: Optional[int]
    user_id: Optional[int]
    amount: float
    payment_method: str
    status: str


class PaymentCreate(PaymentBase):
    pass


class PaymentResponse(PaymentBase):
    id: int
    created_at: datetime
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    razorpay_signature: Optional[str] = None

    class Config:
        orm_mode = True


# -----------------------------
# New: Payment order creation request (frontend -> backend)
# -----------------------------
class PaymentOrderRequest(BaseModel):
    amount: float
    user_id: int
    booking_id: Optional[int] = None
    movie_id: Optional[int] = None
    seat_ids: Optional[List[str]] = None


# -----------------------------
# New: Payment verification request (frontend -> backend)
# -----------------------------
class PaymentVerifyRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    user_id: Optional[int] = None
    movie_id: Optional[int] = None
    seat_ids: Optional[List[str]] = None


# -----------------------------
# 📝 Review Schemas
# -----------------------------
class ReviewBase(BaseModel):
    movie_id: int
    rating: int
    comment: Optional[str] = None


class ReviewCreate(ReviewBase):
    pass


class ReviewResponse(ReviewBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        orm_mode = True


# -----------------------------
# 💳 Payment Confirmation Schema
# -----------------------------
class PaymentConfirm(BaseModel):
    user_email: str
    movie_id: int
    selected_seats: List[str]
    amount: float
