from typing import List

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from . import models, schemas
from .database import engine, get_db
from .scoring_rules import validate_matchup

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="IpponBoard - Judo Referee API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/athletes", response_model=schemas.AthleteOut)
def create_athlete(athlete: schemas.AthleteCreate, db: Session = Depends(get_db)):
    try:
        db_athlete = models.Athlete(**athlete.model_dump())
        db.add(db_athlete)
        db.commit()
        db.refresh(db_athlete)
        return db_athlete
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=500, detail="Database error while saving athlete."
        ) from exc


@app.get("/athletes", response_model=List[schemas.AthleteOut])
def list_athletes(db: Session = Depends(get_db)):
    return db.query(models.Athlete).all()


@app.post("/competitions", response_model=schemas.CompetitionOut)
def create_competition(comp: schemas.CompetitionCreate, db: Session = Depends(get_db)):
    db_comp = models.Competition(**comp.model_dump())
    db.add(db_comp)
    db.commit()
    db.refresh(db_comp)
    return db_comp


@app.get("/competitions", response_model=List[schemas.CompetitionOut])
def list_competitions(db: Session = Depends(get_db)):
    return db.query(models.Competition).all()


@app.post("/matches", response_model=schemas.MatchOut)
def create_match(match: schemas.MatchCreate, db: Session = Depends(get_db)):
    white = (
        db.query(models.Athlete)
        .filter(models.Athlete.id == match.white_athlete_id)
        .first()
    )
    blue = (
        db.query(models.Athlete)
        .filter(models.Athlete.id == match.blue_athlete_id)
        .first()
    )

    if not white or not blue:
        raise HTTPException(status_code=404, detail="One or both athletes were not found.")

    error_reason = validate_matchup(
        white_id=white.id,
        blue_id=blue.id,
        white_weight=white.weight_class,
        blue_weight=blue.weight_class,
        white_belt=white.belt,
        blue_belt=blue.belt,
        match_weight=match.weight_class,
    )
    if error_reason:
        raise HTTPException(status_code=400, detail=error_reason)

    try:
        db_match = models.Match(**match.model_dump(), status="in_progress")
        db.add(db_match)
        db.commit()
        db.refresh(db_match)
        return db_match
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to register match.") from exc


@app.get("/matches", response_model=List[schemas.MatchOut])
def list_matches(db: Session = Depends(get_db)):
    return db.query(models.Match).order_by(models.Match.created_at.desc()).all()


@app.put("/matches/{match_id}", response_model=schemas.MatchOut)
def update_match(
    match_id: int,
    payload: schemas.MatchResultUpdate,
    db: Session = Depends(get_db),
):
    db_match = db.query(models.Match).filter(models.Match.id == match_id).first()
    if not db_match:
        raise HTTPException(status_code=404, detail="Match not found")

    for field, value in payload.model_dump().items():
        setattr(db_match, field, value)

    db.commit()
    db.refresh(db_match)
    return db_match
