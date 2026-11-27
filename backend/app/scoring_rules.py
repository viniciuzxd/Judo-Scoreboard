from dataclasses import dataclass
from typing import Optional

BELT_RANK = {
    "white": 0,
    "gray": 1,
    "blue": 2,
    "yellow": 3,
    "orange": 4,
    "green": 5,
    "purple": 6,
    "brown": 7,
    "black": 8,
}


@dataclass
class FighterScore:
    wazaari: int = 0
    shido: int = 0
    ippon: bool = False


@dataclass
class MatchOutcome:
    finished: bool
    winner: Optional[str] = None
    method: Optional[str] = None


def validate_matchup(
    white_id: int,
    blue_id: int,
    white_weight: str,
    blue_weight: str,
    white_belt: str,
    blue_belt: str,
    match_weight: str,
) -> Optional[str]:
    belt_pt = {
        "white": "Branca",
        "gray": "Cinza",
        "blue": "Azul",
        "yellow": "Amarela",
        "orange": "Laranja",
        "green": "Verde",
        "purple": "Roxa",
        "brown": "Marrom",
        "black": "Preta",
    }

    if white_id == blue_id:
        return "Um atleta não pode lutar contra ele mesmo."

    if white_weight != match_weight or blue_weight != match_weight:
        return f"Divergência de peso: ambos os judocas devem pertencer à categoria {match_weight}."

    rank_w = BELT_RANK.get(white_belt.lower())
    rank_b = BELT_RANK.get(blue_belt.lower())
    if rank_w is None or rank_b is None:
        return "Ambos os atletas devem possuir uma faixa válida."

    if abs(rank_w - rank_b) > 2:
        return (
            f"Luta injusta bloqueada: faixa {belt_pt[white_belt.lower()]} contra "
            f"faixa {belt_pt[blue_belt.lower()]} ultrapassa o limite técnico de 2 graduações."
        )

    return None


def evaluate_osaekomi(seconds: int) -> Optional[str]:
    """Returns the score awarded based on hold-down duration (IJF rules)."""
    if seconds >= 20:
        return "ippon"
    if seconds >= 10:
        return "wazaari"
    return None


def check_match_state(
    white: FighterScore,
    blue: FighterScore,
    time_remaining: int,
    is_golden_score: bool,
) -> MatchOutcome:
    if white.ippon:
        return MatchOutcome(True, "white", "ippon")
    if blue.ippon:
        return MatchOutcome(True, "blue", "ippon")

    if white.wazaari >= 2:
        return MatchOutcome(True, "white", "wazaari_awasete_ippon")
    if blue.wazaari >= 2:
        return MatchOutcome(True, "blue", "wazaari_awasete_ippon")

    if white.shido >= 3:
        return MatchOutcome(True, "blue", "hansoku_make")
    if blue.shido >= 3:
        return MatchOutcome(True, "white", "hansoku_make")

    if is_golden_score:
        if white.wazaari > blue.wazaari:
            return MatchOutcome(True, "white", "golden_score_wazaari")
        if blue.wazaari > white.wazaari:
            return MatchOutcome(True, "blue", "golden_score_wazaari")

    if not is_golden_score and time_remaining <= 0:
        if white.wazaari > blue.wazaari:
            return MatchOutcome(True, "white", "wazaari_advantage")
        if blue.wazaari > white.wazaari:
            return MatchOutcome(True, "blue", "wazaari_advantage")
        return MatchOutcome(False, None, "enter_golden_score")

    return MatchOutcome(False, None, None)
