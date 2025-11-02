from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Define the location of the database file.
# This path points to the data volume mounted in the Docker container.
DATABASE_URL = "sqlite:///./data/nexus_vault.db"

# The 'connect_args' is needed specifically for SQLite to allow it to be used
# in a multi-threaded environment like a web server.
engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)

# SessionLocal will be the class used to create database sessions for each request.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base will be used as a base class for our database models (in models.py).
Base = declarative_base()