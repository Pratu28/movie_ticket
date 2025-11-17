# app/routers/seats.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import schemas, models
from app.database import get_db

router = APIRouter(prefix="/seats", tags=["Seats"])

@router.post("/", response_model=schemas.SeatResponse, status_code=status.HTTP_201_CREATED)
def create_seat(s: schemas.SeatCreate, db: Session = Depends(get_db)):
    if not db.query(models.Showtime).get(s.showtime_id):
        raise HTTPException(404, "Showtime not found")
    seat = models.Seat(showtime_id=s.showtime_id, row=s.row, number=s.number)
    db.add(seat)
    db.commit()
    db.refresh(seat)
    return seat

@router.get("/showtime/{showtime_id}", response_model=list[schemas.SeatResponse])
def seats_for_showtime(showtime_id: int, db: Session = Depends(get_db)):
    return db.query(models.Seat).filter(models.Seat.showtime_id == showtime_id).all()


