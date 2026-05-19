// =============================================================================
// LevelParser — Parsea un PNG de nivel a datos de tilemap + objetos
//
// El PNG debe ser de 80×45 px (1 px = 1 tile 16×16).
// Usa new Image() + canvas offscreen (compatible con file://).
// Devuelve una Promise con { tiles, objects, width, height }.
// =============================================================================

class LevelParser {
    /**
     * Carga y parsea un PNG de nivel.
     * @param {string} pngUrl — URL del PNG (file:// o http://)
     * @returns {Promise<{tiles: number[][], objects: object[], width: number, height: number}>}
     */
    static parse(pngUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';

            img.onload = () => {
                try {
                    const w = img.width;
                    const h = img.height;

                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);

                    const imageData = ctx.getImageData(0, 0, w, h);
                    const data = imageData.data;

                    resolve(LevelParser._process(data, w, h));
                } catch (err) {
                    reject(err);
                }
            };

            img.onerror = () => reject(new Error(`LevelParser: no se pudo cargar "${pngUrl}"`));
            img.src = pngUrl;
        });
    }

    /**
     * Procesa el ImageData crudo y produce los datos de nivel.
     * @private
     */
    static _process(data, w, h) {
        // Array 2D de tile IDs; -1 = vacío
        const tiles = Array.from({ length: h }, () => new Array(w).fill(CONFIG.TILE.EMPTY));

        // Primera pasada — terreno sólido
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const hex = LevelParser._hexAt(data, w, x, y);
                if (CONFIG.SOLID_COLORS.has(hex)) {
                    tiles[y][x] = CONFIG.COLOR_TO_TILE[hex];
                }
            }
        }

        // Segunda pasada — objetos por flood-fill
        const objects = [];
        const visited = new Uint8Array(w * h);

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (visited[y * w + x]) continue;

                const hex = LevelParser._hexAt(data, w, x, y);
                if (!CONFIG.OBJECT_COLORS.has(hex)) continue;

                const pixels = LevelParser._floodFill(data, w, h, x, y, hex, visited);
                const cx = Math.round(pixels.reduce((s, p) => s + p.x, 0) / pixels.length);
                const cy = Math.round(pixels.reduce((s, p) => s + p.y, 0) / pixels.length);

                objects.push({
                    type: CONFIG.COLOR_TO_OBJECT[hex],
                    tileX: cx,
                    tileY: cy
                });
            }
        }

        return { tiles, objects, width: w, height: h };
    }

    /** Flood-fill 4-direccional; marca píxeles en `visited` y devuelve lista de {x,y} */
    static _floodFill(data, w, h, startX, startY, targetHex, visited) {
        const pixels = [];
        const stack = [[startX, startY]];

        while (stack.length > 0) {
            const [x, y] = stack.pop();
            if (x < 0 || x >= w || y < 0 || y >= h) continue;
            if (visited[y * w + x]) continue;
            if (LevelParser._hexAt(data, w, x, y) !== targetHex) continue;

            visited[y * w + x] = 1;
            pixels.push({ x, y });
            stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        }
        return pixels;
    }

    /** Devuelve el color hex (#RRGGBB mayúsculas) del píxel en (x,y) */
    static _hexAt(data, w, x, y) {
        const i = (y * w + x) * 4;
        return '#' + [data[i], data[i + 1], data[i + 2]]
            .map(v => v.toString(16).padStart(2, '0').toUpperCase())
            .join('');
    }
}