from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import datetime
from app import schemas, models
from app.database import get_db

router = APIRouter()


# ✅ Handle CORS Preflight (Axios POST fix)
@router.options("/")
async def options_movies(request: Request):
    """
    Handles browser CORS preflight requests (Axios POST fix)
    """
    return {"message": "CORS preflight successful"}


# ✅ Create a new movie
@router.post("/", response_model=schemas.MovieResponse, status_code=status.HTTP_201_CREATED)
def create_movie(m: schemas.MovieCreate, db: Session = Depends(get_db)):
    try:
        print(f"🎬 Received Movie Data: {m}")

        # Convert release_date and end_date if strings
        def parse_date(date_str):
            if isinstance(date_str, str):
                try:
                    return datetime.strptime(date_str, "%Y-%m-%d")
                except ValueError:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Invalid date format for '{date_str}'. Use YYYY-MM-DD.",
                    )
            return date_str

        release_date = parse_date(getattr(m, "release_date", datetime.utcnow()))
        end_date = parse_date(getattr(m, "end_date", None))

        # ✅ Add fallback values for optional fields
        genre = getattr(m, "genre", "Drama")
        language = getattr(m, "language", "English")
        rating = getattr(m, "rating", 0.0)
        cast = getattr(m, "cast", "Not specified")
        crew = getattr(m, "crew", "Not specified")
        director = getattr(m, "director", "Unknown")
        summary = getattr(m, "summary", "No summary available.")
        trailer_url = getattr(m, "trailer_url", "")

        # ✅ Validate required fields
        if not m.title or not m.description or not m.duration or not m.poster_url:
            raise HTTPException(status_code=400, detail="Missing required fields in request.")

        # ✅ Create movie
        movie = models.Movie(
            title=m.title,
            description=m.description,
            duration=m.duration,
            genre=genre,
            language=language,
            rating=rating,
            release_date=release_date,
            end_date=end_date,
            poster_url=m.poster_url,
            cast=cast,
            crew=crew,
            director=director,
            summary=summary,
            trailer_url=trailer_url,
        )

        db.add(movie)
        db.commit()
        db.refresh(movie)

        print(f"✅ Movie '{m.title}' created successfully!")
        return movie

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        print(f"❌ Error while creating movie: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Internal Server Error: {str(e)}"
        )


# ✅ Get all movies
@router.get("/", response_model=list[schemas.MovieResponse])
def list_movies(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    try:
        movies = db.query(models.Movie).offset(skip).limit(limit).all()
        if not movies:
            print("⚠️ No movies found in database.")
            return []  # Return empty list instead of 404
        print(f"📽 Found {len(movies)} movies in database.")
        return movies
    except Exception as e:
        print(f"❌ Error fetching movies: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving movies")


# ✅ Get movie by ID
@router.get("/{movie_id}", response_model=schemas.MovieResponse)
def get_movie(movie_id: int, db: Session = Depends(get_db)):
    try:
        movie = db.query(models.Movie).filter(models.Movie.id == movie_id).first()
        if not movie:
            print(f"⚠️ Movie ID {movie_id} not found.")
            raise HTTPException(status_code=404, detail="Movie not found")
        return movie
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error fetching movie: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving movie")


# ✅ Optional: Movies currently available (for dashboard)
@router.get("/dashboard/available", response_model=list[schemas.MovieResponse])
def get_available_movies(db: Session = Depends(get_db)):
    try:
        current_date = datetime.utcnow()
        movies = (
            db.query(models.Movie)
            .filter(models.Movie.release_date <= current_date)
            .order_by(models.Movie.release_date.desc())
            .all()
        )
        if not movies:
            print("⚠️ No available movies found.")
            return []
        return movies
    except Exception as e:
        print(f"❌ Error fetching available movies: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving available movies")
