from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AthleteCreate(BaseModel):
    name: str
    dojo: str
    belt: str
    weight_class: str


class AthleteOut(AthleteCreate):
    id: int

    class Config:
        from_attributes = True


class CompetitionCreate(BaseModel):
    title: str
    date: str


class CompetitionOut(CompetitionCreate):
    id: int

    class Config:
        from_attributes = True


class MatchCreate(BaseModel):
    competition_id: Optional[int] = None
    weight_class: str
    white_athlete_id: int
    blue_athlete_id: int
    duration_seconds: int = 240


class MatchResultUpdate(BaseModel):
    white_wazaari: int
    white_shido: int
    white_ippon: bool
    blue_wazaari: int
    blue_shido: int
    blue_ippon: bool
    is_golden_score: bool
    status: str
    winner_side: Optional[str] = None
    win_method: Optional[str] = None


class MatchOut(BaseModel):
    id: int
    weight_class: str
    white_athlete: AthleteOut
    blue_athlete: AthleteOut
    white_wazaari: int
    white_shido: int
    white_ippon: bool
    blue_wazaari: int
    blue_shido: int
    blue_ippon: bool
    duration_seconds: int
    is_golden_score: bool
    status: str
    winner_side: Optional[str]
    win_method: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
