from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app import models, schemas, database

router = APIRouter()

# Create Seat
@router.post("/", response_model=schemas.Seat)
def create_seat(seat: schemas.SeatCreate, db: Session = Depends(database.get_db)):
    db_seat = models.Seat(**seat.dict())
    db.add(db_seat)
    db.commit()
    db.refresh(db_seat)
    return db_seat

# Get all Seats
@router.get("/", response_model=list[schemas.Seat])
def get_seats(db: Session = Depends(database.get_db)):
    return db.query(models.Seat).all()

