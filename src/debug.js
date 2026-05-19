// =============================================================================
// debug.js — Utilidades de depuración en tiempo de ejecución.
// Solo para desarrollo. Incluir en index.html antes de main.js.
// Sin Node, sin librerías extra. Acceso via window.GameDebug
// =============================================================================

const GameDebug = (() => {

    // ── Acceso al juego ───────────────────────────────────────────────────────

    function getGame() { return window.game || null; }

    function getScene(key) { const g = getGame(); return g ? g.scene.getScene(key) : null; }

    function getGS() { return getScene('GameScene'); }

    // ── Simulación de input ───────────────────────────────────────────────────

    /** Simula keydown+keyup en window (Phaser escucha window). */
    function pressKey(code) {
        const opts = { code, bubbles: true, cancelable: true };
        window.dispatchEvent(new KeyboardEvent('keydown', opts));
        setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', opts)), 60);
    }

    /**
     * Simula un evento de puntero sobre el canvas en coordenadas del JUEGO.
     * @param {number} gameX — coordenada X en el espacio del juego (0–1280)
     * @param {number} gameY — coordenada Y en el espacio del juego (0–720)
     * @param {'move'|'down'|'up'} type
     */
    function pointerAt(gameX, gameY, type = 'move') {
        const canvas = document.querySelector('canvas');
        if (!canvas) { console.warn('[GameDebug] canvas no encontrado'); return; }
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width / CONFIG.WIDTH;
        const scaleY = rect.height / CONFIG.HEIGHT;
        const clientX = rect.left + gameX * scaleX;
        const clientY = rect.top + gameY * scaleY;
        const evtName = type === 'move' ? 'pointermove' :
            type === 'down' ? 'pointerdown' : 'pointerup';
        canvas.dispatchEvent(new PointerEvent(evtName, {
            clientX,
            clientY,
            button: 0,
            buttons: type === 'down' ? 1 : 0,
            bubbles: true
        }));
    }

    /** Clic completo (move → down → up) en coordenadas del juego. */
    function clickAt(gameX, gameY) {
        pointerAt(gameX, gameY, 'move');
        pointerAt(gameX, gameY, 'down');
        pointerAt(gameX, gameY, 'up');
    }

    // ── Tilemap helpers ───────────────────────────────────────────────────────

    /** Devuelve el índice del tile en posición (tileX, tileY), o null si no hay capa. */
    function getTile(tileX, tileY) {
        const gs = getGS();
        if (!gs || !gs.terrainLayer) return null;
        const t = gs.terrainLayer.getTileAt(tileX, tileY);
        return t ? t.index : -1;
    }

    /**
     * Busca la primera posición de tile que sea vacía (índice -1) y tenga
     * suelo sólido justo debajo. Excluye la zona del HUD inferior.
     * @returns {{ tileX, tileY, gameX, gameY } | null}
     */
    function findSolidFloorTile() {
        const gs = getGS();
        if (!gs || !gs.terrainLayer) return null;
        const layer = gs.terrainLayer;
        const maxTileY = Math.floor((CONFIG.HEIGHT - CONFIG.HUD_HEIGHT) / CONFIG.TILE_SIZE) - 1;

        for (let ty = 5; ty < maxTileY; ty++) {
            for (let tx = 5; tx < CONFIG.MAP_WIDTH - 5; tx++) {
                const here = layer.getTileAt(tx, ty);
                const below = layer.getTileAt(tx, ty + 1);
                if ((!here || here.index === -1) && below && below.index !== -1) {
                    return {
                        tileX: tx,
                        tileY: ty,
                        gameX: tx * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2,
                        gameY: ty * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2
                    };
                }
            }
        }
        return null;
    }

    // ── Acciones de juego ─────────────────────────────────────────────────────

    /** Selecciona un objeto de la paleta (1-6). */
    function selectSlot(n) {
        pressKey(`Digit${n}`);
        console.log(`[GameDebug] Slot ${n} seleccionado`);
    }

    /**
     * Selecciona un tipo de objeto por nombre y lo coloca en la primera
     * posición válida disponible.
     * @param {string} type  clave de _inventory (ej. 'camaElastica')
     */
    function autoPlace(type) {
        const gs = getGS();
        if (!gs) { console.warn('[GameDebug] GameScene no activa'); return; }
        if (!gs._inventory || (gs._inventory[type] || 0) <= 0) {
            console.warn(`[GameDebug] Sin inventario de: ${type}`);
            return;
        }
        gs.selectObject(type);
        const pos = findSolidFloorTile();
        if (!pos) { console.warn('[GameDebug] No se encontró tile válido'); return; }
        console.log(`[GameDebug] Colocando ${type} en tile (${pos.tileX},${pos.tileY}) → game (${pos.gameX},${pos.gameY})`);
        setTimeout(() => {
            pointerAt(pos.gameX, pos.gameY, 'move');
            setTimeout(() => clickAt(pos.gameX, pos.gameY), 80);
        }, 100);
        return pos;
    }

    // ── Manipulación de estado para tests ─────────────────────────────────────

    /** Establece la cantidad de un objeto en el inventario. */
    function setInventory(type, count) {
        const gs = getGS();
        if (!gs || !gs._inventory) { console.warn('[GameDebug] GameScene no activa'); return; }
        gs._inventory[type] = count;
        gs.events.emit('game:inventoryUpdate', {...gs._inventory });
        console.log(`[GameDebug] Inventario: ${type} = ${count}`);
    }

    /** Fuerza la aparición inmediata de un ratón en la primera zona de inicio. */
    function spawnMouse() {
        const gs = getGS();
        if (!gs || !gs.startZones || gs.startZones.length === 0) return;
        const z = gs.startZones[0];
        const m = new Mouse(gs, z.x, z.y - CONFIG.TILE_SIZE, 1);
        m.gameScene = gs;
        gs.mice.add(m);
        console.log('[GameDebug] Ratón spawneado en', z.x, z.y);
        return m;
    }

    // ── Inspección de estado ──────────────────────────────────────────────────

    /** Vuelca el estado completo del juego en consola. */
    function dump() {
        const gs = getGS();
        if (!gs) { console.log('[GameDebug] GameScene no activa'); return; }
        console.group('[GameDebug] Estado del juego');
        console.log('Ratones:', gs.mice ? .getChildren().map(m => ({
            x: Math.round(m.x),
            y: Math.round(m.y),
            state: m.state,
            hasChips: m.hasChips,
            active: m.active
        })));
        console.log('Gatos:', gs.cats ? .getChildren().map(c => ({
            x: Math.round(c.x),
            y: Math.round(c.y),
            state: c.state
        })));
        console.log('Objetos colocados:', gs.placeableObjects ? .getChildren().map(o => ({
            type: o.objectType,
            x: Math.round(o.x),
            y: Math.round(o.y),
            used: o._used
        })));
        console.log('Inventario:', gs._inventory);
        console.log('Cooldowns:', gs._cooldowns);
        console.log('Rescatados:', gs._rescued, '/', gs._totalMice);
        console.log('Con patatas:', gs._rescuedChips);
        console.log('En cola de spawn:', gs._spawnQueue);
        console.groupEnd();
    }

    // ── Utilidades de tiles ───────────────────────────────────────────────────

    /** Pinta en consola una porción del tilemap (útil para verificar generación). */
    function printMap(startX = 0, startY = 0, w = 40, h = 20) {
        const gs = getGS();
        if (!gs || !gs.terrainLayer) { console.warn('[GameDebug] terrainLayer no disponible'); return; }
        const layer = gs.terrainLayer;
        let out = '';
        for (let ty = startY; ty < startY + h; ty++) {
            let row = `${String(ty).padStart(2,' ')} `;
            for (let tx = startX; tx < startX + w; tx++) {
                const t = layer.getTileAt(tx, ty);
                const idx = t ? t.index : -1;
                row += idx === -1 ? '.' : String(idx);
            }
            out += row + '\n';
        }
        console.log('[GameDebug] Mapa:\n' + out);
    }

    console.log('%c[GameDebug] Cargado. Usa GameDebug.dump(), .autoPlace(), .spawnMouse(), etc.',
        'color:#00ccff;font-weight:bold');

    return {
        getGame,
        getScene,
        getGS,
        pressKey,
        pointerAt,
        clickAt,
        getTile,
        findSolidFloorTile,
        selectSlot,
        autoPlace,
        setInventory,
        spawnMouse,
        dump,
        printMap
    };
})();