from __future__ import annotations

from dataclasses import dataclass, field

from src.game.level_models import LoadedLevel
from src.game.states import GameState, MouseState
from src.game.terrain import TerrainGrid


@dataclass
class MouseRuntime:
    position: tuple[int, int]
    facing: int = 1
    state: MouseState = MouseState.SPAWNING
    fall_distance: int = 0
    has_chips: bool = False


@dataclass
class Simulation:
    level: LoadedLevel
    terrain: TerrainGrid
    state: GameState = GameState.RUNNING
    elapsed_ms: int = 0
    spawned_count: int = 0
    active_mice: list[MouseRuntime] = field(default_factory=list)
    rescued_total: int = 0
    rescued_with_chips: int = 0

    @classmethod
    def from_level(cls, level: LoadedLevel) -> "Simulation":
        return cls(level=level, terrain=TerrainGrid.from_level(level))

    def tick(self, delta_ms: int) -> None:
        if self.state is not GameState.RUNNING:
            return
        self.elapsed_ms += delta_ms
        self._spawn_mice_if_needed()
        self._update_mice()
        self._update_outcome()

    def _spawn_mice_if_needed(self) -> None:
        while self.spawned_count < self.level.metadata.mouse_total:
            required_elapsed = self.spawned_count * self.level.metadata.mouse_spawn_interval_ms
            if self.elapsed_ms < required_elapsed:
                break
            self.active_mice.append(MouseRuntime(position=self.level.mouse_spawn.center))
            self.spawned_count += 1

    def _update_mice(self) -> None:
        survivors: list[MouseRuntime] = []
        for mouse in self.active_mice:
            x, y = mouse.position
            if mouse.position in self.level.burrow.cells:
                self.rescued_total += 1
                if mouse.has_chips or not self.level.metadata.chips_required:
                    self.rescued_with_chips += 1
                continue
            if any(abs(x - chip_x) <= 0 and abs(y - chip_y) <= 0 for chip_x, chip_y in self._chip_cells()):
                mouse.has_chips = True
                mouse.state = MouseState.CARRYING_CHIPS
            floor = self.terrain.find_floor_below(x, y, 1)
            if floor is None and self.terrain.in_bounds(x, y + 1):
                mouse.position = (x, y + 1)
                mouse.state = MouseState.FALLING
                mouse.fall_distance += 1
            else:
                if mouse.fall_distance > 12:
                    mouse.state = MouseState.CRYING
                elif mouse.state is not MouseState.CARRYING_CHIPS:
                    mouse.state = MouseState.WALKING
                mouse.fall_distance = 0
                self._move_mouse_horizontally(mouse)
            survivors.append(mouse)
        self.active_mice = survivors

    def _move_mouse_horizontally(self, mouse: MouseRuntime) -> None:
        if mouse.state is MouseState.CRYING:
            return

        target_x = self._target_x_for_mouse(mouse)
        x, y = mouse.position
        direction = 0
        if target_x > x:
            direction = 1
        elif target_x < x:
            direction = -1
        elif mouse.facing != 0:
            direction = mouse.facing

        if direction == 0:
            return

        next_x = x + direction
        if not self.terrain.in_bounds(next_x, y) or self.terrain.is_solid(next_x, y):
            mouse.facing *= -1
            return

        mouse.facing = direction
        mouse.position = (next_x, y)

    def _target_x_for_mouse(self, mouse: MouseRuntime) -> int:
        if mouse.has_chips or not self.level.metadata.chips_required:
            return self.level.burrow.center[0]

        chip_centers = sorted(region.center for region in self.level.chips_spawns)
        if not chip_centers:
            return self.level.burrow.center[0]

        current_x, _ = mouse.position
        return min(chip_centers, key=lambda point: abs(point[0] - current_x))[0]

    def _chip_cells(self) -> set[tuple[int, int]]:
        return {region.center for region in self.level.chips_spawns}

    def _update_outcome(self) -> None:
        if self.rescued_with_chips >= self.level.metadata.rescue_target:
            self.state = GameState.VICTORY
            return
        remaining_total = self.level.metadata.mouse_total - self.rescued_total
        potential_total = self.rescued_with_chips + remaining_total
        if potential_total < self.level.metadata.rescue_target:
            self.state = GameState.DEFEAT
