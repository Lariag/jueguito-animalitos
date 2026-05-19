from __future__ import annotations

from enum import StrEnum


class MouseState(StrEnum):
    SPAWNING = "spawning"
    WALKING = "walking"
    FALLING = "falling"
    BOUNCING = "bouncing"
    CLIMBING = "climbing"
    DIGGING = "digging"
    TELLING_JOKE = "telling_joke"
    CRYING = "crying"
    CARRYING_CHIPS = "carrying_chips"
    RESCUED = "rescued"
    KIDNAPPED = "kidnapped"


class GameState(StrEnum):
    RUNNING = "running"
    PAUSED = "paused"
    VICTORY = "victory"
    DEFEAT = "defeat"
