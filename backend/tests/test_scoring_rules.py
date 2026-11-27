from app.scoring_rules import (
    FighterScore,
    check_match_state,
    evaluate_osaekomi,
    validate_matchup,
)


def test_validate_matchup_accepts_matching_weight_and_safe_belt_gap():
    assert (
        validate_matchup(
            white_id=1,
            blue_id=2,
            white_weight="-73kg",
            blue_weight="-73kg",
            white_belt="white",
            blue_belt="blue",
            match_weight="-73kg",
        )
        is None
    )


def test_validate_matchup_rejects_same_athlete_and_weight_mismatch():
    assert (
        validate_matchup(1, 1, "-73kg", "-73kg", "white", "white", "-73kg")
        == "Um atleta não pode lutar contra ele mesmo."
    )
    assert (
        validate_matchup(1, 2, "-60kg", "-73kg", "white", "white", "-73kg")
        == "Divergência de peso: ambos os judocas devem pertencer à categoria -73kg."
    )


def test_validate_matchup_rejects_unsafe_or_unknown_belt_ranks():
    assert "Luta injusta bloqueada" in validate_matchup(
        1, 2, "-73kg", "-73kg", "white", "brown", "-73kg"
    )
    assert validate_matchup(
        1, 2, "-73kg", "-73kg", "unknown", "white", "-73kg"
    ) == "Ambos os atletas devem possuir uma faixa válida."


def test_osaekomi_thresholds():
    assert evaluate_osaekomi(9) is None
    assert evaluate_osaekomi(10) == "wazaari"
    assert evaluate_osaekomi(19) == "wazaari"
    assert evaluate_osaekomi(20) == "ippon"


def test_wazaari_awasete_ippon():
    white = FighterScore(wazaari=2)
    blue = FighterScore(wazaari=1)
    result = check_match_state(white, blue, time_remaining=120, is_golden_score=False)
    assert result.finished is True
    assert result.winner == "white"
    assert result.method == "wazaari_awasete_ippon"


def test_hansoku_make_by_three_shidos():
    white = FighterScore(shido=3)
    blue = FighterScore(shido=1)
    result = check_match_state(white, blue, time_remaining=90, is_golden_score=False)
    assert result.finished is True
    assert result.winner == "blue"
    assert result.method == "hansoku_make"


def test_time_up_tied_triggers_golden_score():
    white = FighterScore(wazaari=1, shido=2)
    blue = FighterScore(wazaari=1, shido=0)
    result = check_match_state(white, blue, time_remaining=0, is_golden_score=False)
    assert result.finished is False
    assert result.method == "enter_golden_score"


def test_golden_score_ends_on_wazaari():
    white = FighterScore(wazaari=1)
    blue = FighterScore(wazaari=0)
    result = check_match_state(white, blue, time_remaining=35, is_golden_score=True)
    assert result.finished is True
    assert result.winner == "white"
    assert result.method == "golden_score_wazaari"
