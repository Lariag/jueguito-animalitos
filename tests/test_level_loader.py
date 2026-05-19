from __future__ import annotations

from pathlib import Path

import pygame
import pytest

from src.game.config import COLOR_TO_MARKER, Marker
from src.game.level_loader import load_level
from src.game.level_validation import LevelValidationError


@pytest.fixture(scope="module", autouse=True)
def pygame_init() -> None:
    pygame.init()
    yield
    pygame.quit()


@pytest.fixture()
def sample_level_files(tmp_path: Path) -> tuple[Path, Path]:
    image_path = tmp_path / "level_001.png"
    metadata_path = tmp_path / "level_001.toml"

    surface = pygame.Surface((8, 6))
    surface.fill((0, 0, 0))

    colors = {definition.marker: definition.color for definition in COLOR_TO_MARKER.values()}

    surface.set_at((1, 1), colors[Marker.MOUSE_SPAWN])
    surface.set_at((6, 1), colors[Marker.BURROW])
    surface.set_at((2, 4), colors[Marker.DIGGABLE_TERRAIN])
    surface.set_at((3, 4), colors[Marker.DIGGABLE_TERRAIN])
    surface.set_at((4, 4), colors[Marker.DIGGABLE_TERRAIN])
    surface.set_at((5, 4), colors[Marker.DIGGABLE_TERRAIN])
    surface.set_at((3, 2), colors[Marker.CHIPS_SPAWN])
    surface.set_at((4, 1), colors[Marker.TRAMPOLINE])
    pygame.image.save(surface, str(image_path))

    metadata_path.write_text(
        "\n".join(
            (
                'id = "level_001"',
                'name = "Nivel de prueba"',
                "width = 8",
                "height = 6",
                "mouse_total = 5",
                "mouse_spawn_interval_ms = 1000",
                "rescue_target = 3",
                "chips_required = true",
                "penguin_enabled = true",
                "penguin_spawn_min_ms = 15000",
                "penguin_spawn_max_ms = 30000",
                "",
                "[inventory]",
                "trampoline = 1",
                "climb_dispenser = 0",
                "nail_sharpener = 0",
                "ball = 0",
                "microphone = 0",
                "chips = 0",
            )
        ),
        encoding="utf-8",
    )

    return image_path, metadata_path


def test_load_level_parses_png_and_toml(sample_level_files: tuple[Path, Path]) -> None:
    image_path, metadata_path = sample_level_files

    loaded_level = load_level(image_path, metadata_path)

    assert loaded_level.metadata.level_id == "level_001"
    assert loaded_level.metadata.width == 8
    assert loaded_level.mouse_spawn.center == (1, 1)
    assert loaded_level.burrow.center == (6, 1)
    assert loaded_level.chips_spawns[0].center == (3, 2)
    assert loaded_level.placed_objects[0].marker is Marker.TRAMPOLINE
    assert (2, 4) in loaded_level.solid_cells


def test_load_level_rejects_unknown_color(sample_level_files: tuple[Path, Path]) -> None:
    image_path, metadata_path = sample_level_files
    surface = pygame.image.load(str(image_path))
    surface.set_at((0, 0), (12, 34, 56))
    pygame.image.save(surface, str(image_path))

    with pytest.raises(LevelValidationError, match="Unknown color"):
        load_level(image_path, metadata_path)


def test_load_level_requires_chips_when_configured(tmp_path: Path) -> None:
    image_path = tmp_path / "level_002.png"
    metadata_path = tmp_path / "level_002.toml"
    surface = pygame.Surface((4, 4))
    surface.fill((0, 0, 0))

    colors = {definition.marker: definition.color for definition in COLOR_TO_MARKER.values()}
    surface.set_at((0, 0), colors[Marker.MOUSE_SPAWN])
    surface.set_at((3, 0), colors[Marker.BURROW])
    pygame.image.save(surface, str(image_path))

    metadata_path.write_text(
        "\n".join(
            (
                'id = "level_002"',
                'name = "Sin patatas"',
                "width = 4",
                "height = 4",
                "mouse_total = 2",
                "mouse_spawn_interval_ms = 1000",
                "rescue_target = 1",
                "chips_required = true",
                "penguin_enabled = false",
                "penguin_spawn_min_ms = 15000",
                "penguin_spawn_max_ms = 30000",
                "",
                "[inventory]",
                "trampoline = 0",
                "climb_dispenser = 0",
                "nail_sharpener = 0",
                "ball = 0",
                "microphone = 0",
                "chips = 0",
            )
        ),
        encoding="utf-8",
    )

    with pytest.raises(LevelValidationError, match="chips spawn"):
        load_level(image_path, metadata_path)
