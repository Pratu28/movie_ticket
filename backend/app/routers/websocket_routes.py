from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from datetime import datetime
import json

router = APIRouter()

# Keep connected clients
active_connections = []


@router.websocket("/ws/book")
async def websocket_endpoint(websocket: WebSocket, db: Session = Depends(get_db)):
    await websocket.accept()
    active_connections.append(websocket)
    print("✅ Client connected:", websocket.client)

    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)

            user_id = payload.get("user_id")
            movie_id = payload.get("movie_id")
            showtime_id = payload.get("showtime_id")
            seat_id = payload.get("seat_id")

            # 🧠 Validation
            if not all([user_id, movie_id, seat_id]):
                await websocket.send_json(
                    {"status": "error", "message": "Invalid booking data."}
                )
                continue

            # Check if seat already booked
            existing = (
                db.query(models.Booking)
                .filter_by(movie_id=movie_id, seat_id=seat_id)
                .first()
            )

            if existing:
                await websocket.send_json(
                    {"status": "error", "message": f"Seat {seat_id} already booked!"}
                )
                continue

            # Create booking entry
            new_booking = models.Booking(
                user_id=user_id,
                movie_id=movie_id,
                showtime_id=showtime_id,
                seat_id=seat_id,
                status="confirmed",
                created_at=datetime.utcnow(),
            )
            db.add(new_booking)
            db.commit()
            db.refresh(new_booking)

            # 🟢 Broadcast seat update to all clients
            response = {
                "status": "success",
                "seat_id": seat_id,
                "user_id": user_id,
                "movie_id": movie_id,
            }
            for conn in active_connections:
                await conn.send_json(response)

    except WebSocketDisconnect:
        print("❌ Client disconnected:", websocket.client)
        active_connections.remove(websocket)
