// =============================================================================
// CONFIG — Constantes globales del juego
// Sin módulos ES6; todo en el objeto global CONFIG.
// =============================================================================

const CONFIG = {
    // Resolución y tile
    WIDTH: 1280,
    HEIGHT: 720,
    TILE_SIZE: 16,
    MAP_WIDTH: 80, // tiles
    MAP_HEIGHT: 45, // tiles

    // Física
    GRAVITY: 600, // px/s²

    // Velocidades (px/s)
    MOUSE_SPEED: 60,
    CAT_WALK_SPEED: 30,
    PENGUIN_SPEED: 150,

    // Gameplay
    FALL_SAFE_TILES: 3, // tiles de caída segura
    CAT_DETECT_RADIUS: 40, // px — radio de detección de gato
    CAT_ZONE_RADIUS: 80, // px — radio de patrulla del gato
    BALL_DETECT_RADIUS: 64, // px — radio en que el gato detecta la pelota
    MOUSE_SPAWN_INTERVAL: 1200, // ms entre salidas de ratones

    // Timings (ms)
    PENGUIN_MIN_INTERVAL: 15000,
    PENGUIN_MAX_INTERVAL: 30000,
    JOKE_DURATION: 5000,
    MICROPHONE_COOLDOWN: 20000,
    BALL_COOLDOWN: 15000,
    CAT_BITE_DURATION: 800,
    CAT_STUN_DURATION: 1500,
    CAT_WALK_DURATION: 2000,
    CAT_SIT_MIN: 3000,
    CAT_SIT_MAX: 8000,
    MOUSE_IDLE_DURATION: 400,

    // Trampoline
    TRAMPOLINE_RESTITUTION: 1.0, // conserva 100% de la energía

    // Colores de nivel (hex MAYÚSCULAS — usados por LevelParser)
    LEVEL_COLORS: {
        TERRAIN: '#6B4226',
        START_ZONE: '#90EE90',
        BURROW: '#8B0000',
        CAT_SPAWN: '#FF6600',
        CHIPS: '#FFD700',
        WALL_BG: '#D2B48C'
    },

    // IDs de tile en el tilemap (usados en el array 2D)
    TILE: {
        EMPTY: -1,
        TERRAIN: 0,
        START_ZONE: 1,
        BURROW: 2,
        WALL_BG: 3
    },

    // UI
    HUD_HEIGHT: 72, // px — altura de la barra inferior
    HUD_TOP_HEIGHT: 40, // px — altura del panel superior

    // Profundidades (z-index)
    DEPTH: {
        BG: 0,
        TERRAIN: 10,
        OBJECTS: 20,
        ENTITIES: 30,
        VFX: 40,
        UI: 100
    }
};

// Mapeo hex → tile ID (para LevelParser)
CONFIG.COLOR_TO_TILE = {
  [CONFIG.LEVEL_COLORS.TERRAIN]: CONFIG.TILE.TERRAIN,
  [CONFIG.LEVEL_COLORS.START_ZONE]: CONFIG.TILE.START_ZONE,
  [CONFIG.LEVEL_COLORS.BURROW]: CONFIG.TILE.BURROW,
  [CONFIG.LEVEL_COLORS.WALL_BG]: CONFIG.TILE.WALL_BG
};

// Colores que generan tiles sólidos
CONFIG.SOLID_COLORS = new Set([
  CONFIG.LEVEL_COLORS.TERRAIN,
  CONFIG.LEVEL_COLORS.START_ZONE,
  CONFIG.LEVEL_COLORS.BURROW,
  CONFIG.LEVEL_COLORS.WALL_BG
]);

// Colores que generan marcadores de objeto (necesitan flood-fill)
CONFIG.OBJECT_COLORS = new Set([
  CONFIG.LEVEL_COLORS.START_ZONE,
  CONFIG.LEVEL_COLORS.BURROW,
  CONFIG.LEVEL_COLORS.CAT_SPAWN,
  CONFIG.LEVEL_COLORS.CHIPS
]);

// Mapeo hex → tipo de objeto
CONFIG.COLOR_TO_OBJECT = {
  [CONFIG.LEVEL_COLORS.START_ZONE]: 'start_zone',
  [CONFIG.LEVEL_COLORS.BURROW]: 'burrow',
  [CONFIG.LEVEL_COLORS.CAT_SPAWN]: 'cat_spawn',
  [CONFIG.LEVEL_COLORS.CHIPS]: 'chips'
};

CONFIG.NON_COLLIDING_TILES = new Set([
    CONFIG.TILE.WALL_BG
]);

CONFIG.isSolidTileIndex = function (tileIndex) {
    return tileIndex !== CONFIG.TILE.EMPTY && !CONFIG.NON_COLLIDING_TILES.has(tileIndex);
};