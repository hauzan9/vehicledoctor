from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

DATABASE_URL = "sqlite:///./vehicledoctor.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    nickname = Column(String, nullable=False)
    type = Column(String, nullable=False)   # motor | mobil
    brand = Column(String, nullable=False)
    model = Column(String, nullable=False)
    year = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)


class RepairHistory(Base):
    __tablename__ = "repair_history"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, nullable=False)
    vehicle_nickname = Column(String)
    symptoms = Column(Text)
    diagnosis = Column(Text)
    root_cause = Column(Text)
    actions = Column(Text)          # rekomendasi tindakan (newline-separated)
    health_score = Column(Integer)  # 0-100
    urgency_level = Column(String)  # aman | perlu_dicek | segera_kebengkel
    maintenance_tips = Column(Text) # tips perawatan (newline-separated)
    created_at = Column(DateTime, default=datetime.utcnow)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)
