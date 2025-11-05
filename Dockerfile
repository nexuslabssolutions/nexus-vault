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

# Backend Setup
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ./backend /app 

# Frontend Static Files Setup
COPY --from=frontend-builder /app/dist /app/static 

# Permissions
ARG USER_ID=1000
ARG GROUP_ID=1000

# Create a non-root group and user to run the application securely.
RUN groupadd --gid $GROUP_ID appgroup || true && \
    useradd -s /bin/bash --uid $USER_ID -g appgroup -m appuser || true

# Create a 'data' directory.
RUN mkdir -p /app/data

# Assign ownership of the 'data' directory to our new non-root user.
RUN chown $USER_ID:$GROUP_ID /app/data

# Set read/write/execute permissions for the user and group on the 'data' directory.
RUN chmod 775 /app/data

# Switch from the 'root' user to our new, unprivileged 'appuser'.
USER appuser

# Inform Docker that the container listens on port 8000 at runtime.
EXPOSE 8000

# Define the default command to run when the container starts.
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]