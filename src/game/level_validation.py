from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from src.game.config import Marker, REQUIRED_INVENTORY_KEYS
from src.game.level_models import LevelMetadata, Region


class LevelValidationError(ValueError):
    pass


@dataclass(frozen=True)
class LevelSource:
    image_path: Path
    metadata_path: Path


def validate_metadata(metadata: LevelMetadata) -> None:
    if metadata.width <= 0 or metadata.height <= 0:
        raise LevelValidationError("Level width and height must be positive")
    if metadata.mouse_total <= 0:
        raise LevelValidationError("mouse_total must be greater than zero")
    if metadata.rescue_target <= 0 or metadata.rescue_target > metadata.mouse_total:
        raise LevelValidationError("rescue_target must be between 1 and mouse_total")
    if metadata.mouse_spawn_interval_ms <= 0:
        raise LevelValidationError("mouse_spawn_interval_ms must be greater than zero")
    if metadata.penguin_spawn_min_ms > metadata.penguin_spawn_max_ms:
        raise LevelValidationError(
            "penguin_spawn_min_ms must be less than or equal to penguin_spawn_max_ms"
        )
    missing_keys = [key for key in REQUIRED_INVENTORY_KEYS if key not in metadata.inventory]
    if missing_keys:
        missing = ", ".join(missing_keys)
        raise LevelValidationError(f"Missing inventory keys: {missing}")


def validate_regions(
    metadata: LevelMetadata,
    mouse_spawns: tuple[Region, ...],
    burrows: tuple[Region, ...],
    cat_patrol_regions: tuple[Region, ...],
    cat_spawns: tuple[Region, ...],
    chips_spawns: tuple[Region, ...],
    microphones: tuple[Region, ...],
    solid_cells: frozenset[tuple[int, int]],
) -> None:
    if len(mouse_spawns) != 1:
        raise LevelValidationError("Level must contain exactly one mouse spawn region")
    if len(burrows) != 1:
        raise LevelValidationError("Level must contain exactly one burrow region")
    if cat_spawns and not cat_patrol_regions:
        raise LevelValidationError("Level with cat spawns must define at least one cat patrol region")
    if metadata.chips_required and not chips_spawns:
        raise LevelValidationError("Level requires at least one chips spawn when chips_required is true")
    if microphones and any(cell in burrows[0].cells for region in microphones for cell in region.cells):
        raise LevelValidationError("Microphone region cannot overlap the burrow region")
    for region in mouse_spawns + burrows + cat_spawns + chips_spawns + microphones:
        if any(cell in solid_cells for cell in region.cells):
            raise LevelValidationError(f"Region {region.marker} overlaps diggable terrain")


def validate_potential_route(
    solid_cells: frozenset[tuple[int, int]],
    mouse_spawn: Region,
    burrow: Region,
    width: int,
    height: int,
) -> None:
    start = mouse_spawn.center
    target_cells = set(burrow.cells)
    stack = [start]
    visited = {start}

    while stack:
        x, y = stack.pop()
        if (x, y) in target_cells:
            return
        for next_point in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            next_x, next_y = next_point
            if next_x < 0 or next_x >= width or next_y < 0 or next_y >= height:
                continue
            if next_point in solid_cells or next_point in visited:
                continue
            visited.add(next_point)
            stack.append(next_point)

    raise LevelValidationError("Level has no potential route between mouse spawn and burrow")
