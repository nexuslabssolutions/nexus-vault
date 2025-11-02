# ==================================
# STAGE 1: FRONTEND BUILDER (Node)
# ==================================
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

# ==================================
# STAGE 2: PRODUCTION BACKEND (Python)
# ==================================
FROM python:3.11-slim AS production
WORKDIR /app

# --- Backend Setup ---
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ./backend /app 

# --- Frontend Static Files Setup ---
COPY --from=frontend-builder /app/dist /app/static 

# --- FIX VOLUME PERMISSIONS & USER MISMATCH ---
ARG USER_ID=1000
ARG GROUP_ID=1000

# This RUN command is now cleaned of invisible characters
RUN groupadd --gid $GROUP_ID appgroup || true && \
    useradd -s /bin/bash --uid $USER_ID -g appgroup -m appuser || true

# These commands will now run correctly
RUN mkdir -p /app/data
RUN chown $USER_ID:$GROUP_ID /app/data
RUN chmod 775 /app/data

USER appuser

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]