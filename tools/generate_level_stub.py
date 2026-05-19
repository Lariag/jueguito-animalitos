from __future__ import annotations

from pathlib import Path

import pygame

from src.game.config import COLOR_TO_MARKER, Marker


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    levels_dir = root / "levels"
    levels_dir.mkdir(parents=True, exist_ok=True)

    pygame.init()
    surface = pygame.Surface((32, 18))
    surface.fill((0, 0, 0))

    colors = {definition.marker: definition.color for definition in COLOR_TO_MARKER.values()}
    for x in range(2, 30):
        surface.set_at((x, 9), colors[Marker.DIGGABLE_TERRAIN])

    for x in range(0, 32):
        surface.set_at((x, 17), colors[Marker.DIGGABLE_TERRAIN])

    surface.set_at((3, 8), colors[Marker.MOUSE_SPAWN])
    surface.set_at((15, 8), colors[Marker.CHIPS_SPAWN])
    surface.set_at((27, 8), colors[Marker.BURROW])

    pygame.image.save(surface, str(levels_dir / "level_stub.png"))
    (levels_dir / "level_stub.toml").write_text(
        "\n".join(
            (
                'id = "level_stub"',
                'name = "Nivel stub"',
                "width = 32",
                "height = 18",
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
                "climb_dispenser = 1",
                "nail_sharpener = 1",
                "ball = 1",
                "microphone = 1",
                "chips = 0",
            )
        ),
        encoding="utf-8",
    )
    pygame.quit()


if __name__ == "__main__":
    main()
