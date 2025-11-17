# app/routers/theaters.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import schemas, models
from app.database import get_db

router = APIRouter(prefix="/theaters", tags=["Theaters"])

@router.post("/", response_model=schemas.TheaterResponse, status_code=status.HTTP_201_CREATED)
def create_theater(t: schemas.TheaterCreate, db: Session = Depends(get_db)):
    th = models.Theater(name=t.name, location=t.location)
    db.add(th)
    db.commit()
    db.refresh(th)
    return th

@router.get("/", response_model=list[schemas.TheaterResponse])
def list_theaters(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Theater).offset(skip).limit(limit).all()

@router.get("/{theater_id}", response_model=schemas.TheaterResponse)
def get_theater(theater_id: int, db: Session = Depends(get_db)):
    the = db.query(models.Theater).get(theater_id)
    if not the:
        raise HTTPException(404, "Theater not found")
    return the



