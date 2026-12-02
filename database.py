import os

from dotenv import load_dotenv
from sqlalchemy import create_engine, URL, make_url

load_dotenv()

cloud_url = os.getenv("DATABASE_URL")

if cloud_url:
    # Debesijos PostgreSQL adresas (su SSL parametrais, jei nurodyti).
    database_url = make_url(cloud_url).set(drivername="postgresql+psycopg")
else:
    database_url = URL.create(
        "postgresql+psycopg",
        username=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "5432")),
        database=os.getenv("DB_NAME")
    )

engine = create_engine(database_url, pool_pre_ping=True)
