# -------------------------
# BASE PYTHON IMAGE
# -------------------------
FROM python:3.11-slim

# -------------------------
# SYSTEM DEPENDENCIES
# -------------------------
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    libyaml-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# -------------------------
# SET WORKDIR
# -------------------------
WORKDIR /app

# -------------------------
# COPY REQUIREMENTS FIRST (for caching)
# -------------------------
COPY requirements.txt .

# -------------------------
# UPGRADE PIP & INSTALL PYTHON DEPENDENCIES
# -------------------------
RUN pip install --upgrade pip setuptools wheel
RUN pip install --no-cache-dir -r requirements.txt

# -------------------------
# COPY PROJECT
# -------------------------
COPY . .

# -------------------------
# EXPOSE FASTAPI PORT
# -------------------------
EXPOSE 8000

# -------------------------
# START FASTAPI SERVER
# -------------------------
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
