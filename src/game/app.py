from __future__ import annotations

from pathlib import Path

import pygame

from src.game.config import (
    BACKGROUND_COLOR,
    DEFAULT_LEVEL_SCALE,
    DEFAULT_WINDOW_SIZE,
    GRID_COLOR,
    MARKER_RENDER_COLORS,
    Marker,
    WINDOW_TITLE,
)
from src.game.level_loader import load_level
from src.game.simulation import Simulation
from src.game.states import GameState


def _default_level_paths() -> tuple[Path, Path]:
    root = Path(__file__).resolve().parents[2]
    return (root / "levels" / "level_stub.png", root / "levels" / "level_stub.toml")


def run() -> None:
    image_path, metadata_path = _default_level_paths()
    if not image_path.exists() or not metadata_path.exists():
        raise FileNotFoundError(
            "Default level not found. Run `conda run -n jueguito-onlain python -m tools.generate_level_stub`."
        )

    level = load_level(image_path, metadata_path)
    simulation = Simulation.from_level(level)
    window_size = (level.metadata.width * DEFAULT_LEVEL_SCALE, level.metadata.height * DEFAULT_LEVEL_SCALE)

    pygame.init()
    screen = pygame.display.set_mode(window_size or DEFAULT_WINDOW_SIZE)
    pygame.display.set_caption(WINDOW_TITLE)
    clock = pygame.time.Clock()
    font = pygame.font.SysFont("consolas", 16)
    running = True
    paused = False

    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                paused = not paused

        if not paused and simulation.state is GameState.RUNNING:
            simulation.tick(clock.get_time())

        screen.fill(BACKGROUND_COLOR)
        _draw_level(screen, simulation)
        _draw_hud(screen, simulation, font, paused)
        pygame.display.flip()
        clock.tick(60)

    pygame.quit()


def _draw_level(screen: pygame.Surface, simulation: Simulation) -> None:
    scale = DEFAULT_LEVEL_SCALE
    level = simulation.level

    for y in range(level.metadata.height):
        for x in range(level.metadata.width):
            rect = pygame.Rect(x * scale, y * scale, scale, scale)
            if (x, y) in simulation.terrain.solid_cells:
                pygame.draw.rect(screen, MARKER_RENDER_COLORS[Marker.DIGGABLE_TERRAIN], rect)
            elif (x, y) in simulation.terrain.climbable_backwall_cells:
                pygame.draw.rect(screen, MARKER_RENDER_COLORS[Marker.CLIMBABLE_BACKWALL], rect)
            else:
                pygame.draw.rect(screen, GRID_COLOR, rect, 1)

    _draw_region(screen, level.mouse_spawn.cells, MARKER_RENDER_COLORS[Marker.MOUSE_SPAWN], scale)
    _draw_region(screen, level.burrow.cells, MARKER_RENDER_COLORS[Marker.BURROW], scale)
    for region in level.cat_patrol_regions:
        _draw_region(screen, region.cells, MARKER_RENDER_COLORS[Marker.CAT_PATROL], scale)
    for region in level.chips_spawns:
        _draw_region(screen, region.cells, MARKER_RENDER_COLORS[Marker.CHIPS_SPAWN], scale)
    for region in level.placed_objects:
        _draw_region(screen, region.cells, MARKER_RENDER_COLORS[region.marker], scale)

    for mouse in simulation.active_mice:
        rect = pygame.Rect(mouse.position[0] * scale, mouse.position[1] * scale, scale, scale)
        color = (255, 220, 120) if mouse.has_chips else (210, 210, 255)
        pygame.draw.rect(screen, color, rect)


def _draw_region(
    screen: pygame.Surface,
    cells: tuple[tuple[int, int], ...],
    color: tuple[int, int, int],
    scale: int,
) -> None:
    for x, y in cells:
        pygame.draw.rect(screen, color, pygame.Rect(x * scale, y * scale, scale, scale))


def _draw_hud(
    screen: pygame.Surface,
    simulation: Simulation,
    font: pygame.font.Font,
    paused: bool,
) -> None:
    lines = [
        f"estado: {simulation.state.value}",
        f"pausa: {'si' if paused else 'no'} (espacio)",
        f"ratones activos: {len(simulation.active_mice)}",
        f"rescatados: {simulation.rescued_total}",
        f"rescatados con patatas: {simulation.rescued_with_chips}/{simulation.level.metadata.rescue_target}",
        f"salidos: {simulation.spawned_count}/{simulation.level.metadata.mouse_total}",
    ]

    padding = 8
    line_height = 18
    box_height = padding * 2 + line_height * len(lines)
    box_width = 320
    overlay = pygame.Surface((box_width, box_height), pygame.SRCALPHA)
    overlay.fill((8, 10, 14, 180))
    screen.blit(overlay, (8, 8))

    for index, line in enumerate(lines):
        text = font.render(line, True, (230, 230, 230))
        screen.blit(text, (16, 16 + index * line_height))
