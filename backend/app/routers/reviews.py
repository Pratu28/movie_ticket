# app/routers/reviews.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import schemas, models
from app.database import get_db

router = APIRouter(prefix="/reviews", tags=["Reviews"])

@router.post("/", response_model=schemas.ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(r: schemas.ReviewCreate, db: Session = Depends(get_db)):
    if not db.query(models.User).get(r.user_id):
        raise HTTPException(404, "User not found")
    if not db.query(models.Movie).get(r.movie_id):
        raise HTTPException(404, "Movie not found")
    rev = models.Review(user_id=r.user_id, movie_id=r.movie_id, rating=r.rating, comment=r.comment)
    db.add(rev)
    db.commit()
    db.refresh(rev)
    return rev

@router.get("/", response_model=list[schemas.ReviewResponse])
def list_reviews(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Review).offset(skip).limit(limit).all()



