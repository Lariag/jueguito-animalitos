from __future__ import annotations

from pathlib import Path

import pygame

from src.game.config import COLOR_TO_MARKER, Marker
from src.game.level_loader import load_level
from src.game.simulation import Simulation
from src.game.states import GameState


def test_simulation_spawns_and_reaches_victory(tmp_path: Path) -> None:
    pygame.init()
    image_path = tmp_path / "sim_level.png"
    metadata_path = tmp_path / "sim_level.toml"

    surface = pygame.Surface((6, 3))
    surface.fill((0, 0, 0))

    colors = {definition.marker: definition.color for definition in COLOR_TO_MARKER.values()}
    surface.set_at((0, 0), colors[Marker.MOUSE_SPAWN])
    surface.set_at((2, 0), colors[Marker.CHIPS_SPAWN])
    surface.set_at((5, 0), colors[Marker.BURROW])
    for x in range(6):
        surface.set_at((x, 1), colors[Marker.DIGGABLE_TERRAIN])
    pygame.image.save(surface, str(image_path))

    metadata_path.write_text(
        "\n".join(
            (
                'id = "sim_level"',
                'name = "Sim level"',
                "width = 6",
                "height = 3",
                "mouse_total = 1",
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

    level = load_level(image_path, metadata_path)
    simulation = Simulation.from_level(level)

    simulation.tick(0)
    for _ in range(8):
        simulation.tick(16)

    assert simulation.state is GameState.VICTORY
    pygame.quit()
