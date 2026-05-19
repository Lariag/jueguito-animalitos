// =============================================================================
// LevelGenerator — Generación procedural de niveles
// Devuelve el mismo formato que LevelParser: { tiles, objects, width, height }
// =============================================================================

class LevelGenerator {
    /**
     * Genera un nivel aleatorio a partir de parámetros.
     * @param {object} params
     * @param {number} params.numRatones
     * @param {number} params.numGatos
     * @param {number} params.numPatatas
     * @param {number} params.porcentajeSuelo  — 0-100 (% de tiles de suelo base)
     * @param {number} params.numAgujeros      — agujeros en el suelo base
     * @param {number} params.numPlataformas   — plataformas flotantes extra
     * @returns {{ tiles: number[][], objects: object[], width: number, height: number }}
     */
    static generate(params) {
        const p = Object.assign({
            numRatones: 5,
            numGatos: 1,
            numPatatas: 3,
            porcentajeSuelo: 60,
            numAgujeros: 2,
            numPlataformas: 1
        }, params);

        const W = CONFIG.MAP_WIDTH;
        const H = CONFIG.MAP_HEIGHT;

        // Array de tiles vacío
        const tiles = Array.from({ length: H }, () => new Array(W).fill(CONFIG.TILE.EMPTY));

        // ── 1. Suelo base ────────────────────────────────────────────────────────
        const FLOOR_ROW = H - 4; // fila principal del suelo
        const FLOOR_ROWS = 3; // grosor del suelo

        for (let r = 0; r < FLOOR_ROWS; r++) {
            for (let x = 0; x < W; x++) {
                tiles[FLOOR_ROW + r][x] = CONFIG.TILE.TERRAIN;
            }
        }

        // ── 2. Agujeros ──────────────────────────────────────────────────────────
        const MIN_X = 10; // margen para no romper zona de inicio
        const MAX_X = W - 10;
        const MIN_GAP = 4;
        const MAX_GAP = 8;

        let holeCount = 0;
        let attempts = 0;
        while (holeCount < p.numAgujeros && attempts < 200) {
            attempts++;
            const gapW = LevelGenerator._rnd(MIN_GAP, MAX_GAP);
            const gapX = LevelGenerator._rnd(MIN_X, MAX_X - gapW);

            // No agujero en zona de inicio (x<10) ni en zona de madriguera (x>W-10)
            if (gapX < MIN_X || gapX + gapW > MAX_X) continue;

            for (let r = 0; r < FLOOR_ROWS; r++) {
                for (let x = gapX; x < gapX + gapW; x++) {
                    tiles[FLOOR_ROW + r][x] = CONFIG.TILE.EMPTY;
                }
            }
            holeCount++;
        }

        // ── 3. Plataformas flotantes ──────────────────────────────────────────────
        for (let i = 0; i < p.numPlataformas; i++) {
            const platW = LevelGenerator._rnd(6, 14);
            const platX = LevelGenerator._rnd(5, W - platW - 5);
            const platY = LevelGenerator._rnd(FLOOR_ROW - 16, FLOOR_ROW - 6);
            for (let x = platX; x < platX + platW; x++) {
                tiles[platY][x] = CONFIG.TILE.TERRAIN;
                tiles[platY + 1][x] = CONFIG.TILE.TERRAIN;
            }
        }

        // ── 4. Zona de inicio (izquierda) ─────────────────────────────────────────
        const startTileX = 2;
        const startTileY = FLOOR_ROW - 1;
        for (let r = 0; r < FLOOR_ROWS; r++) {
            for (let x = 0; x < 8; x++) {
                tiles[FLOOR_ROW + r][x] = CONFIG.TILE.START_ZONE;
            }
        }
        // Aseguramos que hay suelo sólido en la zona de inicio
        tiles[FLOOR_ROW][startTileX] = CONFIG.TILE.START_ZONE;

        // ── 5. Madriguera (derecha) ───────────────────────────────────────────────
        const burrowTileX = W - 5;
        for (let r = 0; r < FLOOR_ROWS; r++) {
            for (let x = W - 8; x < W; x++) {
                tiles[FLOOR_ROW + r][x] = CONFIG.TILE.BURROW;
            }
        }

        // ── 6. Objetos ────────────────────────────────────────────────────────────
        const objects = [];

        // Zona de inicio y madriguera
        objects.push({ type: 'start_zone', tileX: startTileX + 2, tileY: FLOOR_ROW });
        objects.push({ type: 'burrow', tileX: burrowTileX, tileY: FLOOR_ROW });

        // Gatos: sobre el suelo, no en zonas de inicio/fin
        const catPositions = LevelGenerator._scatterOnFloor(tiles, p.numGatos, 12, W - 12, FLOOR_ROW, W, H);
        catPositions.forEach(pos => objects.push({ type: 'cat_spawn', tileX: pos.x, tileY: pos.y }));

        // Patatas: dispersas por el suelo
        const chipsPositions = LevelGenerator._scatterOnFloor(tiles, p.numPatatas, 8, W - 8, FLOOR_ROW, W, H);
        chipsPositions.forEach(pos => objects.push({ type: 'chips', tileX: pos.x, tileY: pos.y }));

        return { tiles, objects, width: W, height: H };
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    /** Entero aleatorio en [min, max] */
    static _rnd(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * Distribuye n puntos sobre tiles de suelo en el rango [minX, maxX].
     * Solo usa columnas donde hay suelo (tile != EMPTY) y hay aire encima.
     */
    static _scatterOnFloor(tiles, n, minX, maxX, floorRow, W, H) {
        const candidates = [];
        for (let x = minX; x <= maxX; x++) {
            // Buscar el tile sólido más alto en esta columna dentro del área de suelo
            for (let y = floorRow; y < H; y++) {
                if (tiles[y][x] !== CONFIG.TILE.EMPTY) {
                    // Hay suelo aquí; verificar que hay aire encima
                    if (y > 0 && tiles[y - 1][x] === CONFIG.TILE.EMPTY) {
                        candidates.push({ x, y: y - 1 });
                    }
                    break;
                }
            }
        }

        // Mezclar y tomar n
        LevelGenerator._shuffle(candidates);
        return candidates.slice(0, n);
    }

    /** Fisher-Yates shuffle in-place */
    static _shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
}