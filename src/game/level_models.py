from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from src.game.config import Marker

Point = tuple[int, int]


@dataclass(frozen=True)
class Region:
    marker: Marker
    cells: tuple[Point, ...]
    center: Point


@dataclass(frozen=True)
class LevelMetadata:
    level_id: str
    name: str
    width: int
    height: int
    mouse_total: int
    mouse_spawn_interval_ms: int
    rescue_target: int
    chips_required: bool
    penguin_enabled: bool
    penguin_spawn_min_ms: int
    penguin_spawn_max_ms: int
    inventory: dict[str, int]


@dataclass(frozen=True)
class LoadedLevel:
    image_path: Path
    metadata_path: Path
    metadata: LevelMetadata
    solid_cells: frozenset[Point]
    climbable_backwall_cells: frozenset[Point]
    mouse_spawn: Region
    burrow: Region
    cat_patrol_regions: tuple[Region, ...]
    cat_spawns: tuple[Region, ...]
    ball_spawns: tuple[Region, ...]
    chips_spawns: tuple[Region, ...]
    placed_objects: tuple[Region, ...]
