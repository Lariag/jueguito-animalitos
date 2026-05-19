from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum

WINDOW_TITLE = "Jueguito Onlain"
DEFAULT_WINDOW_SIZE = (1280, 720)
DEFAULT_LEVEL_SCALE = 24
BACKGROUND_COLOR = (24, 28, 36)
GRID_COLOR = (36, 42, 52)

Color = tuple[int, int, int]


class Marker(StrEnum):
    EMPTY = "empty"
    DIGGABLE_TERRAIN = "diggable_terrain"
    CLIMBABLE_BACKWALL = "climbable_backwall"
    MOUSE_SPAWN = "mouse_spawn"
    BURROW = "burrow"
    CAT_PATROL = "cat_patrol"
    CAT_SPAWN = "cat_spawn"
    BALL_SPAWN = "ball_spawn"
    CHIPS_SPAWN = "chips_spawn"
    TRAMPOLINE = "trampoline"
    CLIMB_DISPENSER = "climb_dispenser"
    NAIL_SHARPENER = "nail_sharpener"
    MICROPHONE = "microphone"


MARKER_RENDER_COLORS: dict[Marker, Color] = {
    Marker.DIGGABLE_TERRAIN: (235, 235, 235),
    Marker.CLIMBABLE_BACKWALL: (110, 110, 110),
    Marker.MOUSE_SPAWN: (70, 200, 120),
    Marker.BURROW: (30, 120, 60),
    Marker.CAT_PATROL: (180, 100, 100),
    Marker.CAT_SPAWN: (220, 80, 80),
    Marker.BALL_SPAWN: (240, 150, 60),
    Marker.CHIPS_SPAWN: (250, 220, 80),
    Marker.TRAMPOLINE: (90, 220, 220),
    Marker.CLIMB_DISPENSER: (70, 150, 240),
    Marker.NAIL_SHARPENER: (140, 90, 50),
    Marker.MICROPHONE: (230, 90, 210),
}

@dataclass(frozen=True)
class MarkerDefinition:
    color: Color
    marker: Marker
    is_region: bool


COLOR_DEFINITIONS: tuple[MarkerDefinition, ...] = (
    MarkerDefinition((0, 0, 0), Marker.EMPTY, False),
    MarkerDefinition((255, 255, 255), Marker.DIGGABLE_TERRAIN, False),
    MarkerDefinition((160, 160, 160), Marker.CLIMBABLE_BACKWALL, False),
    MarkerDefinition((0, 255, 0), Marker.MOUSE_SPAWN, True),
    MarkerDefinition((0, 128, 0), Marker.BURROW, True),
    MarkerDefinition((255, 128, 128), Marker.CAT_PATROL, True),
    MarkerDefinition((255, 0, 0), Marker.CAT_SPAWN, True),
    MarkerDefinition((255, 128, 0), Marker.BALL_SPAWN, True),
    MarkerDefinition((255, 255, 0), Marker.CHIPS_SPAWN, True),
    MarkerDefinition((0, 255, 255), Marker.TRAMPOLINE, True),
    MarkerDefinition((0, 128, 255), Marker.CLIMB_DISPENSER, True),
    MarkerDefinition((128, 64, 0), Marker.NAIL_SHARPENER, True),
    MarkerDefinition((255, 0, 255), Marker.MICROPHONE, True),
)

COLOR_TO_MARKER: dict[Color, MarkerDefinition] = {
    definition.color: definition for definition in COLOR_DEFINITIONS
}

REQUIRED_INVENTORY_KEYS: tuple[str, ...] = (
    "trampoline",
    "climb_dispenser",
    "nail_sharpener",
    "ball",
    "microphone",
    "chips",
)
