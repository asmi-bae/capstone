import os
from datetime import datetime
from typing import Optional
from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, DateTime, Text
from sqlalchemy.orm import declarative_base, sessionmaker

DB_PATH = os.environ.get("JATRISUHRIT_DB_PATH", os.path.join(os.path.dirname(__file__), "..", "..", "jatrisuhrit.db"))
DATABASE_URL = os.environ.get("DATABASE_URL", f"sqlite:///{os.path.abspath(DB_PATH)}")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class IncidentRecord(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    location = Column(String, nullable=False)
    node_id = Column(String, nullable=True)
    coordinates = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    incident_type = Column(String, nullable=False)
    reported_time = Column(String, nullable=False)
    vehicles_involved = Column(Integer, default=1)
    casualty_reported = Column(Boolean, default=False)
    diversion_route = Column(String, nullable=False)
    estimated_delay_minutes = Column(Integer, default=15)
    status = Column(String, default="active")
    reporter_source = Column(String, default="community_waze_report")
    created_at = Column(DateTime, default=datetime.utcnow)


class AuditLogRecord(Base):
    __tablename__ = "ai_audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    module = Column(String, nullable=False)
    target_id = Column(String, nullable=False)
    action = Column(String, nullable=False)
    safety_validated = Column(Boolean, default=True)
    details = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


def init_db() -> None:
    Base.metadata.create_all(bind=engine)


def log_ai_action(module: str, target_id: str, action: str, details: str, safety_validated: bool = True) -> None:
    db = SessionLocal()
    try:
        entry = AuditLogRecord(
            module=module,
            target_id=target_id,
            action=action,
            safety_validated=safety_validated,
            details=details,
        )
        db.add(entry)
        db.commit()
    finally:
        db.close()
