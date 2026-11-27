from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from .database import Base


class Athlete(Base):
    __tablename__ = "athletes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    dojo = Column(String, nullable=False)
    belt = Column(String, nullable=False)
    weight_class = Column(String, nullable=False)


class Competition(Base):
    __tablename__ = "competitions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    date = Column(String, nullable=False)
    matches = relationship("Match", back_populates="competition")


class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=True)
    weight_class = Column(String, nullable=False)

    white_athlete_id = Column(Integer, ForeignKey("athletes.id"), nullable=False)
    blue_athlete_id = Column(Integer, ForeignKey("athletes.id"), nullable=False)

    white_wazaari = Column(Integer, default=0)
    white_shido = Column(Integer, default=0)
    white_ippon = Column(Boolean, default=False)

    blue_wazaari = Column(Integer, default=0)
    blue_shido = Column(Integer, default=0)
    blue_ippon = Column(Boolean, default=False)

    duration_seconds = Column(Integer, default=240)
    is_golden_score = Column(Boolean, default=False)
    status = Column(String, default="scheduled")
    winner_side = Column(String, nullable=True)
    win_method = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    competition = relationship("Competition", back_populates="matches")
    white_athlete = relationship("Athlete", foreign_keys=[white_athlete_id])
    blue_athlete = relationship("Athlete", foreign_keys=[blue_athlete_id])
