# app/routers/showtimes.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import schemas, models
from app.database import get_db

router = APIRouter(prefix="/showtimes", tags=["Showtimes"])

@router.post("/", response_model=schemas.ShowtimeResponse, status_code=status.HTTP_201_CREATED)
def create_showtime(s: schemas.ShowtimeCreate, db: Session = Depends(get_db)):
    # validate movie & theater exist
    movie = db.query(models.Movie).get(s.movie_id)
    if not movie:
        raise HTTPException(404, "Movie not found")
    theater = db.query(models.Theater).get(s.theater_id)
    if not theater:
        raise HTTPException(404, "Theater not found")

    showtime = models.Showtime(
        movie_id=s.movie_id,
        theater_id=s.theater_id,
        start_time=s.start_time,
        end_time=s.end_time,
        price=s.price
    )
    db.add(showtime)
    db.commit()
    db.refresh(showtime)
    return showtime


@router.get("/", response_model=list[schemas.ShowtimeResponse])
def list_showtimes(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Showtime).offset(skip).limit(limit).all()


@router.get("/{showtime_id}", response_model=schemas.ShowtimeResponse)
def get_showtime(showtime_id: int, db: Session = Depends(get_db)):
    st = db.query(models.Showtime).get(showtime_id)
    if not st:
        raise HTTPException(404, "Showtime not found")
    return st
