from fastapi import APIRouter, HTTPException
import requests
from bs4 import BeautifulSoup
import re
import google.generativeai as genai  # or openai if using GPT
import os

router = APIRouter(prefix="/ai", tags=["AI Reviews"])

# Configure your Gemini API key
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

@router.post("/review/")
def get_ai_movie_review(query: dict):
    user_query = query.get("query")

    # 1️⃣ Extract movie name (simple regex or AI)
    movie_name = extract_movie_name(user_query)
    if not movie_name:
        raise HTTPException(status_code=400, detail="Movie name not found in query")

    # 2️⃣ Web scraping IMDb reviews
    reviews = scrape_imdb_reviews(movie_name)
    if not reviews:
        raise HTTPException(status_code=404, detail="No reviews found")

    # 3️⃣ Summarize with AI
    summary = summarize_reviews(movie_name, reviews)

    return {
        "movie": movie_name,
        "summary": summary
    }


def extract_movie_name(text):
    # Simple example, can be replaced with AI later
    pattern = r"(?:about|for|of)\s+([A-Za-z0-9\s]+)"
    match = re.search(pattern, text, re.IGNORECASE)
    return match.group(1).strip() if match else None


def scrape_imdb_reviews(movie_name):
    search_url = f"https://www.imdb.com/find?q={movie_name.replace(' ', '+')}"
    res = requests.get(search_url)
    soup = BeautifulSoup(res.text, "html.parser")
    link = soup.select_one(".result_text a")
    if not link:
        return []

    movie_url = f"https://www.imdb.com{link['href']}reviews"
    res = requests.get(movie_url)
    soup = BeautifulSoup(res.text, "html.parser")
    reviews = [r.get_text(strip=True) for r in soup.select(".text.show-more__control")]
    return reviews[:5]  # first few reviews


def summarize_reviews(movie_name, reviews):
    prompt = f"Summarize these reviews for the movie '{movie_name}': {reviews}"
    model = genai.GenerativeModel("gemini-pro")
    response = model.generate_content(prompt)
    return response.text
