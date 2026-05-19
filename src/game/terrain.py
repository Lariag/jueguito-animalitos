from __future__ import annotations

from dataclasses import dataclass

from src.game.level_models import LoadedLevel

Point = tuple[int, int]


@dataclass
class TerrainGrid:
    width: int
    height: int
    solid_cells: set[Point]
    climbable_backwall_cells: set[Point]

    @classmethod
    def from_level(cls, level: LoadedLevel) -> "TerrainGrid":
        return cls(
            width=level.metadata.width,
            height=level.metadata.height,
            solid_cells=set(level.solid_cells),
            climbable_backwall_cells=set(level.climbable_backwall_cells),
        )

    def in_bounds(self, x: int, y: int) -> bool:
        return 0 <= x < self.width and 0 <= y < self.height

    def is_solid(self, x: int, y: int) -> bool:
        return self.in_bounds(x, y) and (x, y) in self.solid_cells

    def is_empty(self, x: int, y: int) -> bool:
        return self.in_bounds(x, y) and (x, y) not in self.solid_cells

    def is_climbable_backwall(self, x: int, y: int) -> bool:
        return self.in_bounds(x, y) and (x, y) in self.climbable_backwall_cells

    def can_stand(self, x: int, y: int, width: int = 1) -> bool:
        if not all(self.in_bounds(x + offset, y) for offset in range(width)):
            return False
        return all(self.is_empty(x + offset, y) for offset in range(width)) and all(
            self.is_solid(x + offset, y + 1) for offset in range(width) if self.in_bounds(x + offset, y + 1)
        )

    def find_floor_below(self, x: int, y: int, max_distance: int) -> Point | None:
        for delta in range(1, max_distance + 1):
            next_y = y + delta
            if not self.in_bounds(x, next_y):
                return None
            if self.is_solid(x, next_y):
                return (x, next_y - 1)
        return None

    def find_climb_target(self, x: int, y: int, direction: int, max_scan: int) -> Point | None:
        for delta_x in range(1, max_scan + 1):
            scan_x = x + (delta_x * direction)
            if not self.in_bounds(scan_x, y):
                return None
            if not self.is_climbable_backwall(scan_x, y):
                continue
            floor = self.find_floor_below(scan_x, y, self.height - y - 1)
            if floor is not None:
                return floor
        return None

    def dig_vertical(self, x: int, y: int) -> tuple[Point, ...]:
        removed: list[Point] = []
        current_y = y
        while self.in_bounds(x, current_y) and self.is_solid(x, current_y):
            point = (x, current_y)
            self.solid_cells.remove(point)
            removed.append(point)
            current_y += 1
        return tuple(removed)

    def slope_direction(self, x: int, y: int) -> int:
        left_support = self.is_solid(x - 1, y + 1) if self.in_bounds(x - 1, y + 1) else False
        right_support = self.is_solid(x + 1, y + 1) if self.in_bounds(x + 1, y + 1) else False
        if left_support and not right_support:
            return 1
        if right_support and not left_support:
            return -1
        return 0
