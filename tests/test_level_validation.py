from __future__ import annotations

import pytest

from src.game.level_models import LevelMetadata
from src.game.level_validation import LevelValidationError, validate_metadata


@pytest.mark.parametrize(
    ("field_name", "field_value", "message"),
    (
        ("mouse_total", 0, "mouse_total"),
        ("mouse_spawn_interval_ms", 0, "mouse_spawn_interval_ms"),
        ("penguin_spawn_min_ms", 50_000, "penguin_spawn_min_ms"),
    ),
)
def test_validate_metadata_rejects_invalid_values(
    field_name: str,
    field_value: int,
    message: str,
) -> None:
    metadata = LevelMetadata(
        level_id="level_001",
        name="Demo",
        width=8,
        height=8,
        mouse_total=4,
        mouse_spawn_interval_ms=1000,
        rescue_target=2,
        chips_required=True,
        penguin_enabled=True,
        penguin_spawn_min_ms=15000,
        penguin_spawn_max_ms=30000,
        inventory={
            "trampoline": 1,
            "climb_dispenser": 1,
            "nail_sharpener": 1,
            "ball": 1,
            "microphone": 1,
            "chips": 1,
        },
    )

    metadata = LevelMetadata(**{**metadata.__dict__, field_name: field_value})

    with pytest.raises(LevelValidationError, match=message):
        validate_metadata(metadata)


def test_validate_metadata_requires_inventory_keys() -> None:
    metadata = LevelMetadata(
        level_id="level_001",
        name="Demo",
        width=8,
        height=8,
        mouse_total=4,
        mouse_spawn_interval_ms=1000,
        rescue_target=2,
        chips_required=True,
        penguin_enabled=True,
        penguin_spawn_min_ms=15000,
        penguin_spawn_max_ms=30000,
        inventory={
            "trampoline": 1,
        },
    )

    with pytest.raises(LevelValidationError, match="Missing inventory keys"):
        validate_metadata(metadata)
