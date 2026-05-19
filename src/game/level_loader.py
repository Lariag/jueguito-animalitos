from __future__ import annotations

from collections import defaultdict, deque
from pathlib import Path
import tomllib

import pygame

from src.game.config import COLOR_TO_MARKER, Marker
from src.game.level_models import LevelMetadata, LoadedLevel, Region
from src.game.level_validation import (
    LevelValidationError,
    validate_metadata,
    validate_potential_route,
    validate_regions,
)

Point = tuple[int, int]


def load_level(image_path: str | Path, metadata_path: str | Path) -> LoadedLevel:
    image_path = Path(image_path)
    metadata_path = Path(metadata_path)

    metadata = _load_metadata(metadata_path)
    validate_metadata(metadata)

    surface = pygame.image.load(str(image_path))
    width, height = surface.get_size()
    if metadata.width != width or metadata.height != height:
        raise LevelValidationError("Metadata dimensions do not match the PNG dimensions")

    marker_cells: dict[Marker, list[Point]] = defaultdict(list)
    solid_cells: set[Point] = set()
    climbable_backwall_cells: set[Point] = set()

    for y in range(height):
        for x in range(width):
            color = surface.get_at((x, y))[:3]
            definition = COLOR_TO_MARKER.get(color)
            if definition is None:
                raise LevelValidationError(f"Unknown color {color} at ({x}, {y})")
            if definition.marker is Marker.DIGGABLE_TERRAIN:
                solid_cells.add((x, y))
            elif definition.marker is Marker.CLIMBABLE_BACKWALL:
                climbable_backwall_cells.add((x, y))
            elif definition.marker is not Marker.EMPTY:
                marker_cells[definition.marker].append((x, y))

    regions = _build_regions(marker_cells)
    mouse_spawns = regions.get(Marker.MOUSE_SPAWN, ())
    burrows = regions.get(Marker.BURROW, ())
    cat_patrol_regions = regions.get(Marker.CAT_PATROL, ())
    cat_spawns = regions.get(Marker.CAT_SPAWN, ())
    ball_spawns = regions.get(Marker.BALL_SPAWN, ())
    chips_spawns = regions.get(Marker.CHIPS_SPAWN, ())
    placed_objects = (
        *regions.get(Marker.TRAMPOLINE, ()),
        *regions.get(Marker.CLIMB_DISPENSER, ()),
        *regions.get(Marker.NAIL_SHARPENER, ()),
        *regions.get(Marker.MICROPHONE, ()),
    )

    validate_regions(
        metadata,
        mouse_spawns,
        burrows,
        cat_patrol_regions,
        cat_spawns,
        chips_spawns,
        regions.get(Marker.MICROPHONE, ()),
        frozenset(solid_cells),
    )
    validate_potential_route(
        frozenset(solid_cells),
        mouse_spawns[0],
        burrows[0],
        width,
        height,
    )

    return LoadedLevel(
        image_path=image_path,
        metadata_path=metadata_path,
        metadata=metadata,
        solid_cells=frozenset(solid_cells),
        climbable_backwall_cells=frozenset(climbable_backwall_cells),
        mouse_spawn=mouse_spawns[0],
        burrow=burrows[0],
        cat_patrol_regions=cat_patrol_regions,
        cat_spawns=cat_spawns,
        ball_spawns=ball_spawns,
        chips_spawns=chips_spawns,
        placed_objects=placed_objects,
    )


def _load_metadata(metadata_path: Path) -> LevelMetadata:
    with metadata_path.open("rb") as handle:
        data = tomllib.load(handle)

    inventory = data.get("inventory")
    if not isinstance(inventory, dict):
        raise LevelValidationError("Metadata must define an inventory table")

    try:
        return LevelMetadata(
            level_id=str(data["id"]),
            name=str(data["name"]),
            width=int(data["width"]),
            height=int(data["height"]),
            mouse_total=int(data["mouse_total"]),
            mouse_spawn_interval_ms=int(data["mouse_spawn_interval_ms"]),
            rescue_target=int(data["rescue_target"]),
            chips_required=bool(data["chips_required"]),
            penguin_enabled=bool(data["penguin_enabled"]),
            penguin_spawn_min_ms=int(data["penguin_spawn_min_ms"]),
            penguin_spawn_max_ms=int(data["penguin_spawn_max_ms"]),
            inventory={key: int(value) for key, value in inventory.items()},
        )
    except KeyError as exc:
        raise LevelValidationError(f"Missing metadata key: {exc.args[0]}") from exc
    except (TypeError, ValueError) as exc:
        raise LevelValidationError(f"Invalid metadata value: {exc}") from exc


def _build_regions(marker_cells: dict[Marker, list[Point]]) -> dict[Marker, tuple[Region, ...]]:
    regions_by_marker: dict[Marker, tuple[Region, ...]] = {}

    for marker, cells in marker_cells.items():
        pending = set(cells)
        built_regions: list[Region] = []
        while pending:
            start = pending.pop()
            queue = deque([start])
            component = [start]
            while queue:
                x, y = queue.popleft()
                for neighbor in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if neighbor in pending:
                        pending.remove(neighbor)
                        queue.append(neighbor)
                        component.append(neighbor)
            built_regions.append(
                Region(marker=marker, cells=tuple(sorted(component)), center=_calculate_center(component))
            )
        regions_by_marker[marker] = tuple(sorted(built_regions, key=lambda region: region.center))

    return regions_by_marker


def _calculate_center(cells: list[Point]) -> Point:
    sum_x = sum(point[0] for point in cells)
    sum_y = sum(point[1] for point in cells)
    count = len(cells)
    return (sum_x // count, sum_y // count)
