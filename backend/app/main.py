from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import os

# Import routers
from app.routers import (
    auth,
    users,
    movies,
    theaters,
    showtimes,
    seats,
    bookings,
    payments,           # ✅ Razorpay payment logic
    payment,            # ✅ Razorpay API router (/api/payment)
    payment_confirm,    # ✅ Confirm payment
    reviews,
    review_ai
)

# -----------------------------------------------------
# ✅ Database import fixed for standalone execution
# -----------------------------------------------------
try:
    from app.database import Base, engine
except ImportError:
    from .database import Base, engine  # fallback for relative import

# =====================================================
# ✅ App Initialization
# =====================================================
app = FastAPI(title="Movie Ticket Booking System API")

# Mount static files
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Create DB tables safely
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"⚠️ Could not create tables: {e}")

# Allow CORS
origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================
# ✅ Include Routers
# =====================================================
app.include_router(auth.router)
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(movies.router, prefix="/movies", tags=["Movies"])
app.include_router(theaters.router, prefix="/theaters", tags=["Theaters"])
app.include_router(showtimes.router, prefix="/showtimes", tags=["Showtimes"])
app.include_router(seats.router, prefix="/seats", tags=["Seats"])
app.include_router(bookings.router, tags=["Bookings"])
app.include_router(payments.router, tags=["Payments"])       # Internal DB payments
app.include_router(payment.router, tags=["Payment API"])     # Razorpay API (/api/payment)
app.include_router(payment_confirm.router, tags=["Payment Confirm"])
app.include_router(reviews.router, prefix="/reviews", tags=["Reviews"])
app.include_router(review_ai.router)

# =====================================================
# ✅ Root + Health
# =====================================================
@app.get("/")
def root():
    return {"message": "Welcome to Movie Ticket Booking System API!"}

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Movie Booking API"}

@app.get("/whoami")
def whoami():
    return JSONResponse({"message": "Auth test working. Check token in frontend."})

# =====================================================
# ✅ WebSocket route for live seat booking updates
# =====================================================
active_connections = {}

@app.websocket("/ws/bookings/{movie_id}")
async def websocket_booking(websocket: WebSocket, movie_id: int):
    await websocket.accept()
    if movie_id not in active_connections:
        active_connections[movie_id] = []
    active_connections[movie_id].append(websocket)

    try:
        while True:
            data = await websocket.receive_json()
            if not data.get("user_id") or not data.get("seat_id"):
                await websocket.send_json({"status": "error", "message": "Missing user_id or seat_id"})
                continue

            print(f"📩 Booking update received for movie {movie_id}: {data}")

            for conn in active_connections[movie_id]:
                if conn != websocket:
                    await conn.send_json(data)

    except WebSocketDisconnect:
        active_connections[movie_id].remove(websocket)
        if not active_connections[movie_id]:
            del active_connections[movie_id]
        print(f"🔴 WebSocket disconnected for movie {movie_id}")
