from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

# LangSmith aktif otomatis via LANGCHAIN_TRACING_V2=true di .env

from models import get_db, init_db, Vehicle, RepairHistory
from diagnosis_workflow import vehicle_workflow

app = FastAPI(title="VehicleDoctor AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db()


# ─────────────────────────────────────────
# Schema
# ─────────────────────────────────────────

class VehicleCreate(BaseModel):
    nickname: str
    type: str       # motor | mobil
    brand: str
    model: str
    year: int

class VehicleOut(BaseModel):
    id: int
    nickname: str
    type: str
    brand: str
    model: str
    year: int
    created_at: datetime

    class Config:
        from_attributes = True

class DiagnoseRequest(BaseModel):
    vehicle_id: int
    symptoms: str
    conversation_history: List[str] = []
    followup_count: int = 0

class DiagnoseResponse(BaseModel):
    status: str                         # need_clarification | complete
    clarification_question: Optional[str] = None
    diagnosis: Optional[dict] = None

class HistoryOut(BaseModel):
    id: int
    vehicle_id: int
    vehicle_nickname: str
    symptoms: str
    diagnosis: str
    root_cause: str
    actions: str
    health_score: int
    urgency_level: str
    maintenance_tips: str
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────
# Vehicle Endpoints
# ─────────────────────────────────────────

@app.get("/vehicles", response_model=List[VehicleOut])
def list_vehicles(db: Session = Depends(get_db)):
    return db.query(Vehicle).order_by(Vehicle.created_at.desc()).all()

@app.post("/vehicles", response_model=VehicleOut)
def add_vehicle(payload: VehicleCreate, db: Session = Depends(get_db)):
    vehicle = Vehicle(**payload.model_dump())
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return vehicle

@app.delete("/vehicles/{vehicle_id}")
def remove_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Kendaraan tidak ditemukan")
    db.delete(vehicle)
    db.commit()
    return {"message": "Kendaraan berhasil dihapus"}


# ─────────────────────────────────────────
# Diagnosis Endpoint
# ─────────────────────────────────────────

@app.post("/diagnose", response_model=DiagnoseResponse)
def diagnose_vehicle(payload: DiagnoseRequest, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.id == payload.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Kendaraan tidak ditemukan")

    initial_state = {
        "vehicle_type": vehicle.type,
        "vehicle_brand": vehicle.brand,
        "vehicle_model": vehicle.model,
        "vehicle_year": vehicle.year,
        "symptoms": payload.symptoms,
        "conversation_history": payload.conversation_history,
        "followup_count": payload.followup_count,
        "need_clarification": False,
        "clarification_question": "",
        "diagnosis_result": None,
        "is_complete": False,
    }

    result = vehicle_workflow.invoke(initial_state)

    if result.get("need_clarification") and not result.get("is_complete"):
        return DiagnoseResponse(
            status="need_clarification",
            clarification_question=result["clarification_question"],
        )

    diagnosis = result["diagnosis_result"]

    record = RepairHistory(
        vehicle_id=vehicle.id,
        vehicle_nickname=vehicle.nickname,
        symptoms=payload.symptoms,
        diagnosis=diagnosis["diagnosis"],
        root_cause=diagnosis["root_cause"],
        actions="\n".join(diagnosis["actions"]),
        health_score=diagnosis["health_score"],
        urgency_level=diagnosis["urgency_level"],
        maintenance_tips="\n".join(diagnosis["maintenance_tips"]),
    )
    db.add(record)
    db.commit()

    return DiagnoseResponse(status="complete", diagnosis=diagnosis)


# ─────────────────────────────────────────
# History Endpoint
# ─────────────────────────────────────────

@app.get("/history", response_model=List[HistoryOut])
def list_history(db: Session = Depends(get_db)):
    return db.query(RepairHistory).order_by(RepairHistory.created_at.desc()).all()


@app.get("/")
def root():
    return {"message": "VehicleDoctor AI Backend is running!"}
