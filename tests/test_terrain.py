from __future__ import annotations

from src.game.terrain import TerrainGrid


def test_terrain_queries_and_digging() -> None:
    terrain = TerrainGrid(
        width=6,
        height=6,
        solid_cells={(2, 2), (2, 3), (2, 4), (4, 5), (5, 5)},
        climbable_backwall_cells={(5, 1), (5, 2), (5, 3)},
    )

    assert terrain.is_solid(2, 2)
    assert terrain.is_empty(1, 1)
    assert terrain.find_floor_below(2, 1, 4) == (2, 1)
    assert terrain.find_climb_target(3, 1, 1, 3) == (5, 4)

    removed = terrain.dig_vertical(2, 2)

    assert removed == ((2, 2), (2, 3), (2, 4))
    assert not terrain.is_solid(2, 2)


def test_slope_direction() -> None:
    terrain = TerrainGrid(
        width=5,
        height=5,
        solid_cells={(0, 2), (3, 2)},
        climbable_backwall_cells=set(),
    )

    assert terrain.slope_direction(1, 1) == 1
    assert terrain.slope_direction(2, 1) == -1
    assert terrain.slope_direction(0, 0) == 0
