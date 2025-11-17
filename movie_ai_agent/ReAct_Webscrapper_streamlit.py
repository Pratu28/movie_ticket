# ReAct_Webscrapper_streamlit.py
"""
Ready-to-paste version of your Streamlit Movie Agent app.
API keys are left empty by default (per your request).
This file contains safe fallbacks so it runs even without Gemini / langchain installed.
"""

import os
import json
import time
import requests
import streamlit as st
from typing import List, Dict
from dotenv import load_dotenv

# optional local summarizer
try:
    from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM
    HAS_TRANSFORMERS = True
except Exception:
    HAS_TRANSFORMERS = False

# HTML parsing
try:
    from bs4 import BeautifulSoup
except Exception:
    BeautifulSoup = None

# LangChain / Gemini integration (optional)
try:
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain.tools import tool
    from langchain.agents import create_agent
    from langchain_core.messages import AIMessage
    LANGCHAIN_AVAILABLE = True
except Exception:
    # allow file to load even if langchain_google_genai is not installed
    LANGCHAIN_AVAILABLE = False
    ChatGoogleGenerativeAI = None
    # no-op decorator fallback for tools so code still works
    def tool(f):
        return f
    create_agent = None
    AIMessage = object

# ----------------------------------------------------------
# ENVIRONMENT
# ----------------------------------------------------------
load_dotenv()
# Leave keys empty by default so the file runs without requiring them.
TMDB_API_KEY = os.getenv("6391415fc15934ab1bd4304bf9249d85", "")                # <-- left empty by default
GEMINI_API_KEY = os.getenv("AIzaSyA1cW4x96PDwHh1McUIZ2EloJ_mw65r1aY", "") or os.getenv("AIzaSyA1cW4x96PDwHh1McUIZ2EloJ_mw65r1aY", "")  # <-- left empty by default

REGION = "IN"
LANGUAGE = "en-US"
REQUEST_TIMEOUT = 10

# ----------------------------------------------------------
# Local summarizer loader (optional)
# ----------------------------------------------------------
_local_summarizer = None

def get_local_summarizer():
    global _local_summarizer
    if _local_summarizer is not None:
        return _local_summarizer
    if not HAS_TRANSFORMERS:
        return None
    try:
        model_name = "facebook/bart-large-cnn"
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
        _local_summarizer = pipeline("summarization", model=model, tokenizer=tokenizer)
        return _local_summarizer
    except Exception:
        return None

# ----------------------------------------------------------
# TMDB HELPER FUNCTIONS
# ----------------------------------------------------------
def get_now_playing_tmdb(region: str = REGION) -> List[Dict]:
    """Fetch now playing movies via TMDb API. Returns empty list if key missing or request fails."""
    if not TMDB_API_KEY:
        return []
    url = "https://api.themoviedb.org/3/movie/now_playing"
    results = []
    for page in range(1, 3):
        params = {
            "api_key": TMDB_API_KEY,
            "language": LANGUAGE,
            "region": region,
            "page": page,
        }
        try:
            r = requests.get(url, params=params, timeout=REQUEST_TIMEOUT)
            r.raise_for_status()
        except Exception:
            # return what we have or empty list on failure
            return results
        data = r.json()
        for m in data.get("results", []):
            results.append({
                "id": m.get("id"),
                "title": m.get("title"),
                "release_date": m.get("release_date"),
                "language": m.get("original_language"),
                "overview": m.get("overview"),
                "poster": f"https://image.tmdb.org/t/p/w500{m.get('poster_path')}" if m.get("poster_path") else None
            })
        if page >= data.get("total_pages", 1):
            break
        time.sleep(0.2)
    return results


def search_movie_tmdb(title: str) -> Dict:
    """Search for a movie by title. Returns message if key missing or no results."""
    if not TMDB_API_KEY:
        return {"message": "TMDb API key not provided."}
    url = "https://api.themoviedb.org/3/search/movie"
    params = {"api_key": TMDB_API_KEY, "query": title, "language": LANGUAGE}
    try:
        r = requests.get(url, params=params, timeout=REQUEST_TIMEOUT)
        r.raise_for_status()
    except Exception as e:
        return {"error": f"Failed to fetch TMDb data: {e}"}
    data = r.json().get("results", [])
    return data[0] if data else {"message": "No results found"}

# ----------------------------------------------------------
# OPENSTREETMAP (FREE ALTERNATIVE TO GOOGLE PLACES)
# ----------------------------------------------------------
def get_theaters_open(city: str, limit: int = 15) -> Dict:
    """Find movie theaters near a city using OpenStreetMap (Nominatim + Overpass)."""
    try:
        geo_url = "https://nominatim.openstreetmap.org/search"
        geo_params = {"q": city, "format": "json", "limit": 1}
        geo_res = requests.get(geo_url, params=geo_params, timeout=10, headers={"User-Agent": "MovieAI/1.0"})
        geo_res.raise_for_status()
        geo_data = geo_res.json()
        if not geo_data:
            return {"error": f"Could not geocode city: {city}"}

        lat, lon = geo_data[0]["lat"], geo_data[0]["lon"]

        overpass_url = "https://overpass-api.de/api/interpreter"
        query = f"""
        [out:json][timeout:25];
        (
          node["amenity"="cinema"](around:20000,{lat},{lon});
          way["amenity"="cinema"](around:20000,{lat},{lon});
          relation["amenity"="cinema"](around:20000,{lat},{lon});
        );
        out center;
        """
        res = requests.post(overpass_url, data={"data": query}, timeout=25)
        res.raise_for_status()
        data = res.json()
        if "elements" not in data or not data["elements"]:
            return {"message": f"No theaters found near {city}"}

        theaters = []
        for el in data["elements"][:limit]:
            tags = el.get("tags", {})
            theaters.append({
                "name": tags.get("name", "Unnamed Cinema"),
                "address": tags.get("addr:street", "N/A"),
                "operator": tags.get("operator", "Unknown"),
                "brand": tags.get("brand", None),
                "latitude": el.get("lat") or el.get("center", {}).get("lat"),
                "longitude": el.get("lon") or el.get("center", {}).get("lon"),
            })
        return {"city": city, "source": "OpenStreetMap", "theaters": theaters}
    except Exception as e:
        return {"error": str(e)}

# ----------------------------------------------------------
# TOOLS (TMDb / OSM)
# ----------------------------------------------------------
@tool
def get_now_playing(region: str = "IN") -> str:
    """List now playing movies in a given region using TMDb."""
    try:
        movies = get_now_playing_tmdb(region)
        return json.dumps(movies[:10], indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@tool
def search_movie(title: str) -> str:
    """Search movie details by title using TMDb."""
    try:
        return json.dumps(search_movie_tmdb(title), indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@tool
def get_theaters(city: str) -> str:
    """Find movie theaters near a given city using OpenStreetMap data."""
    try:
        return json.dumps(get_theaters_open(city), indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@tool
def find_movie_in_city(movie_title: str, city: str) -> str:
    """Find if a movie is currently playing in India and list likely theaters in a given city."""
    try:
        now_playing = get_now_playing_tmdb("IN")
        movie = None
        for m in now_playing:
            if movie_title.lower() in m["title"].lower():
                movie = m
                break
        if not movie:
            return json.dumps({"message": f"{movie_title} is not currently showing in India or not found."}, indent=2)
        theaters_data = get_theaters_open(city)
        theaters = theaters_data.get("theaters", [])
        result = {
            "movie": movie["title"],
            "release_date": movie["release_date"],
            "overview": (movie.get("overview") or "")[:180] + "...",
            "city": city,
            "likely_theaters": [t["name"] for t in theaters[:8]] if theaters else "No data found"
        }
        return json.dumps(result, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

# ----------------------------------------------------------
# MOVIE REVIEWS: Scraper + Summarizer tool
# ----------------------------------------------------------
def scrape_reviews_rottentomatoes(movie_title: str) -> Dict:
    """Scrape user reviews for a movie from RottenTomatoes (best-effort)."""
    if BeautifulSoup is None:
        return {"error": "BeautifulSoup not installed."}
    try:
        search_url = f"https://www.rottentomatoes.com/search?search={requests.utils.quote(movie_title)}"
        r = requests.get(search_url, headers={"User-Agent": "Mozilla/5.0"}, timeout=10)
        r.raise_for_status()
        soup = BeautifulSoup(r.text, "html.parser")

        # best-effort selectors; RottenTomatoes structure can change
        link_tag = soup.select_one("search-page-media-row a")
        if not link_tag:
            alt_link = soup.select_one("a.search-page-media-row")
            if alt_link and alt_link.get("href"):
                link_tag = alt_link

        if not link_tag or not link_tag.get("href"):
            return {"message": f"No RottenTomatoes page found for '{movie_title}'."}

        movie_url = "https://www.rottentomatoes.com" + link_tag["href"]

        review_res = requests.get(movie_url, headers={"User-Agent": "Mozilla/5.0"}, timeout=10)
        review_res.raise_for_status()
        review_soup = BeautifulSoup(review_res.text, "html.parser")

        review_nodes = review_soup.select(".review-text, .small.subtle")
        reviews = []
        for node in review_nodes:
            text = node.get_text(separator=" ", strip=True)
            if text:
                reviews.append(text)
            if len(reviews) >= 8:
                break

        if not reviews:
            meta = review_soup.select_one('meta[name="description"]')
            if meta and meta.get("content"):
                reviews = [meta.get("content")]

        return {"movie": movie_title, "reviews": reviews}
    except Exception as e:
        return {"error": str(e)}

def summarize_reviews_with_llm(movie_title: str, reviews: List[str]) -> Dict:
    """
    Summarize reviews using Gemini if available, otherwise use local summarizer.
    Returns a dict with 'summary' and 'source' or an error.
    """
    text_for_summary = "\n\n".join(reviews)
    prompt = (
        f"Summarize the following audience reviews for '{movie_title}' into 3 concise bullet points "
        f"capturing overall sentiment, common praises, and common complaints:\n\n{text_for_summary}"
    )

    # Try Gemini if available and configured
    if GEMINI_API_KEY and LANGCHAIN_AVAILABLE and ChatGoogleGenerativeAI is not None:
        try:
            gemini = ChatGoogleGenerativeAI(model="gemini-1.5-flash", google_api_key=GEMINI_API_KEY, temperature=0.2)
            resp = gemini.invoke(prompt)
            if hasattr(resp, "content"):
                content = resp.content
                if isinstance(content, list):
                    text = "".join([part.get("text", "") if isinstance(part, dict) else str(part) for part in content])
                else:
                    text = str(content)
            else:
                text = str(resp)
            return {"summary": text.strip(), "source": "Gemini"}
        except Exception as e:
            # fallback to local summarizer
            print("Gemini summarization failed, falling back to local summarizer. Error:", e)

    # Local summarizer fallback
    local = get_local_summarizer()
    if local:
        try:
            out = local(text_for_summary, max_length=120, min_length=30, do_sample=False)
            if isinstance(out, list) and len(out) > 0 and isinstance(out[0], dict) and "summary_text" in out[0]:
                return {"summary": out[0]["summary_text"], "source": "local-transformer"}
            else:
                return {"summary": str(out), "source": "local-transformer"}
        except Exception as e:
            return {"error": f"Local summarizer failed: {e}"}
    else:
        return {"error": "No summarizer available (no Gemini key and no transformers installed)."}

@tool
def get_movie_reviews(movie_title: str) -> str:
    """Tool: scrape reviews and return a summarized JSON result."""
    raw = scrape_reviews_rottentomatoes(movie_title)
    if "error" in raw or "reviews" not in raw:
        return json.dumps(raw, indent=2)
    reviews = raw.get("reviews", [])
    summary_obj = summarize_reviews_with_llm(movie_title, reviews)
    if "error" in summary_obj:
        return json.dumps(summary_obj, indent=2)
    return json.dumps({
        "movie": movie_title,
        "summary": summary_obj.get("summary"),
        "summary_source": summary_obj.get("source"),
        "sample_reviews": reviews[:5]
    }, indent=2)

# ----------------------------------------------------------
# GEMINI LLM + AGENT (with safe fallback)
# ----------------------------------------------------------
if GEMINI_API_KEY and LANGCHAIN_AVAILABLE and ChatGoogleGenerativeAI is not None:
    try:
        llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", google_api_key=GEMINI_API_KEY, temperature=0.2)
        llm_mode = "gemini"
        print("✅ Gemini initialized.")
    except Exception as e:
        print("⚠️ Gemini init failed, falling back to local summarizer for interactive use. Error:", e)
        llm = None
        llm_mode = "local"
else:
    llm = None
    llm_mode = "local"

# Create agent only when all components are present
if LANGCHAIN_AVAILABLE and create_agent is not None and llm is not None:
    agent = create_agent(
        model=llm,
        tools=[get_now_playing, search_movie, get_theaters, find_movie_in_city, get_movie_reviews],
        system_prompt=(
            "You are a ReAct-style AI Movie Agent. "
            "You can use tools to:\n"
            "1. List now playing movies (get_now_playing).\n"
            "2. Search movie details (search_movie).\n"
            "3. Find theaters near any city (get_theaters).\n"
            "4. Find where a movie is playing in a city (find_movie_in_city).\n"
            "5. Fetch and summarize audience reviews (get_movie_reviews).\n"
            "Always respond in JSON format without markdown."
        ),
    )
else:
    agent = None

# ----------------------------------------------------------
# STREAMLIT UI
# ----------------------------------------------------------
st.set_page_config(page_title="🎬 Movie_Scrapper + AI Agent", layout="wide")

st.title("🎬 Movie AI Agent (TMDb + Gemini + OpenStreetMap)")
st.markdown(
    "Ask about movies, theaters, or get summarized audience reviews. "
    "If Gemini is configured the agent uses it; otherwise the app will use a local summarizer if installed."
)

# show which mode is active
if llm_mode == "gemini":
    st.success("Mode: Gemini (online)")
else:
    if get_local_summarizer():
        st.info("Mode: Local summarizer (transformers)")
    else:
        st.warning("Mode: No Gemini key and no local summarizer. Review summarization won't work until one is available.")

query = st.text_input("🎤 Ask me anything:", placeholder="e.g., Show movies playing in Pune or Summarize reviews for Leo")
run_button = st.button("Run Agent")

if run_button:
    if not query or not query.strip():
        st.warning("Please enter a query.")
    else:
        if agent is None:
            st.error("Agent is not available (missing langchain/google-genai integration or Gemini key). You can still use TMDb and OSM tools directly.")
        with st.spinner("🤖 Thinking..."):
            reasoning_trace = ""
            tool_activity = ""
            final_answer = None

            # If agent exists, use it (streams may vary by langchain version)
            if agent is not None:
                try:
                    for chunk in agent.stream({"messages": [{"role": "user", "content": query}]}, stream_mode="updates"):
                        if isinstance(chunk, dict) and "model" in chunk:
                            msg = chunk["model"]["messages"][0]

                            # Tool call
                            if hasattr(msg, "additional_kwargs") and "function_call" in msg.additional_kwargs:
                                fn = msg.additional_kwargs["function_call"].get("name")
                                args = msg.additional_kwargs["function_call"].get("arguments")
                                tool_activity += f"🔧 **Action:** `{fn}` — Args: `{args}`\n\n"

                            # AI message
                            elif isinstance(msg, AIMessage):
                                content = msg.content
                                text_output = ""
                                if isinstance(content, list):
                                    for part in content:
                                        if isinstance(part, dict) and part.get("type") == "text":
                                            text_output += part.get("text", "")
                                elif isinstance(content, str):
                                    text_output = content
                                else:
                                    text_output = str(content)
                                text_output = (
                                    text_output.replace("```json", "")
                                    .replace("```", "")
                                    .split("signature")[0]
                                    .split("safetyRatings")[0]
                                    .strip()
                                )
                                try:
                                    parsed = json.loads(text_output)
                                    final_answer = json.dumps(parsed, indent=2, ensure_ascii=False)
                                except Exception:
                                    final_answer = text_output

                        elif isinstance(chunk, dict) and "tools" in chunk:
                            try:
                                tool_msg = chunk["tools"]["messages"][0]
                                reasoning_trace += f"📊 **Observation:** {tool_msg.content[:300]}...\n\n"
                            except Exception:
                                pass
                except Exception as e:
                    st.error(f"Agent execution failed: {e}")
                    final_answer = None

            # If agent not available or agent failed, attempt simple heuristics:
            if agent is None or final_answer is None:
                q = query.lower()

                # detect "reviews for <movie>"
                if "review" in q or "reviews" in q or "summarize" in q:
                    # naive title extraction
                    movie_title = None
                    if "for " in q:
                        movie_title = query.split("for ", 1)[1].strip()
                    elif "reviews " in q:
                        movie_title = query.split("reviews ", 1)[1].strip()
                    else:
                        movie_title = query.strip()

                    with st.spinner("🔎 Scraping reviews..."):
                        scraped = scrape_reviews_rottentomatoes(movie_title)
                    if "error" in scraped:
                        st.error(scraped.get("error"))
                    elif "reviews" not in scraped:
                        st.info(scraped.get("message", "No reviews found."))
                    else:
                        reviews = scraped["reviews"]
                        summ = summarize_reviews_with_llm(movie_title, reviews)
                        if "error" in summ:
                            st.error(summ["error"])
                        else:
                            st.subheader(f"Summary for '{movie_title}' (source: {summ.get('source')})")
                            st.write(summ.get("summary"))
                            st.markdown("**Sample Reviews:**")
                            for r in reviews[:5]:
                                st.write(f"- {r}")

                else:
                    # fallback: try TMDb search or now playing heuristics
                    if any(tok in q for tok in ["now playing", "playing", "now"]):
                        movies = get_now_playing_tmdb(REGION)
                        if not movies:
                            st.info("No TMDb data (TMDB_API_KEY missing or TMDb unreachable).")
                        else:
                            st.subheader("Now Playing (sample):")
                            for m in movies[:10]:
                                st.markdown(f"**{m['title']}** — Release: {m.get('release_date', 'N/A')} — {m.get('overview','')[:140]}...")
                    elif "theater" in q or "cinema" in q or "where" in q:
                        # try to extract city name (very simple: last word)
                        tokens = query.split()
                        city_guess = tokens[-1]
                        st.info(f"Searching theaters near: {city_guess}")
                        t_json = get_theaters(city_guess)
                        try:
                            parsed = json.loads(t_json)
                            if "theaters" in parsed:
                                st.subheader(f"Theaters near {city_guess}:")
                                for th in parsed["theaters"][:10]:
                                    st.markdown(f"- **{th.get('name')}** — {th.get('address')}")
                            else:
                                st.write(parsed)
                        except Exception:
                            st.write(t_json)
                    else:
                        # default: TMDb search
                        s = search_movie(query)
                        try:
                            parsed = json.loads(s)
                            st.subheader("Search Result (TMDb):")
                            st.json(parsed)
                        except Exception:
                            st.write(s)

            else:
                # agent succeeded with a final_answer
                st.subheader("🧠 Agent Reasoning Trace")
                if reasoning_trace or tool_activity:
                    st.markdown(reasoning_trace + tool_activity)
                else:
                    st.info("No detailed reasoning trace available.")

                st.subheader("✅ Final JSON Response")
                try:
                    parsed_json = json.loads(final_answer)
                    st.json(parsed_json)
                except Exception:
                    st.code(final_answer, language="json")