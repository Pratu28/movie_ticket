import streamlit as st
import requests
from bs4 import BeautifulSoup
from transformers import pipeline
from textblob import TextBlob

# ---------------------------------------------------------
# Page Setup
# ---------------------------------------------------------
st.set_page_config(page_title="🎥 AI Movie Review Chatbot", layout="centered")

st.title("🎬 AI-Based Movie Review Chatbot")
st.write("Enter a movie name or choose from the list below to fetch and summarize reviews from IMDb!")

# ---------------------------------------------------------
# Popular Movies Dropdown
# ---------------------------------------------------------
popular_movies = [
    "Select a movie...",
    "Inception",
    "Titanic",
    "The Dark Knight",
    "Interstellar",
    "Avatar",
    "Barbie",
    "Oppenheimer",
    "Joker",
    "Avengers: Endgame",
    "The Lion King",
]

selected_movie = st.selectbox("🎞 Choose a popular movie:", popular_movies)
typed_movie = st.text_input("✏️ Or enter your own movie name:")

# If user selects a movie from dropdown → use it
# Otherwise use typed name
if selected_movie != "Select a movie...":
    movie_name = selected_movie
else:
    movie_name = typed_movie.strip()

# ---------------------------------------------------------
# Load Summarizer Model (cached)
# ---------------------------------------------------------
@st.cache_resource
def load_summarizer():
    return pipeline("summarization", model="facebook/bart-large-cnn")

summarizer = load_summarizer()

# ---------------------------------------------------------
# Scrape IMDb Reviews
# ---------------------------------------------------------
def scrape_imdb_reviews(movie_name):
    query = movie_name.replace(" ", "+")
    search_url = f"https://www.imdb.com/find?q={query}&s=tt"

    response = requests.get(search_url)
    soup = BeautifulSoup(response.text, "html.parser")

    first_result = soup.find("td", class_="result_text")
    if not first_result:
        return []

    movie_link = "https://www.imdb.com" + first_result.a["href"] + "reviews"
    review_page = requests.get(movie_link)
    review_soup = BeautifulSoup(review_page.text, "html.parser")

    reviews = [rev.get_text(strip=True) for rev in review_soup.find_all("div", class_="text")]
    return reviews[:5]  # Return first 5 reviews only

# ---------------------------------------------------------
# Main Button Action
# ---------------------------------------------------------
if st.button("🎤 Get Reviews and Summarize"):
    if not movie_name:
        st.warning("Please enter or select a movie name.")
    else:
        with st.spinner("🔍 Fetching reviews..."):
            reviews = scrape_imdb_reviews(movie_name)

        if not reviews:
            st.error("No reviews found. Try a different movie.")
        else:
            st.success(f"Fetched {len(reviews)} reviews for **{movie_name}**")

            # Display sample reviews
            st.subheader("📝 Sample Reviews:")
            for i, review in enumerate(reviews, 1):
                st.write(f"**Review {i}:** {review[:350]}...")

            # AI Summarization
            with st.spinner("🤖 Summarizing reviews..."):
                combined_text = " ".join(reviews)
                summary = summarizer(
                    combined_text,
                    max_length=130,
                    min_length=30,
                    do_sample=False
                )[0]["summary_text"]

            st.subheader("🤖 AI Summary:")
            st.write(summary)

            # Sentiment Analysis
            sentiment_score = TextBlob(summary).sentiment.polarity

            if sentiment_score > 0:
                mood = "😊 Positive"
            elif sentiment_score < 0:
                mood = "😞 Negative"
            else:
                mood = "😐 Neutral"

            st.subheader("🎭 Sentiment Analysis:")
            st.write(f"The overall sentiment of the reviews is **{mood}**.")
