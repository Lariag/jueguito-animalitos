// =============================================================================
// PlaceableObject — Clase base para todos los objetos colocables por el jugador.
// =============================================================================

class PlaceableObject extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x — posición en px
     * @param {number} y
     * @param {string} texture
     * @param {number} displayW — ancho de visualización objetivo
     * @param {number} displayH — alto de visualización objetivo
     */
    constructor(scene, x, y, texture, displayW, displayH, isStatic = true) {
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this, isStatic); // true = estático, false = dinámico

        this.setDepth(CONFIG.DEPTH.OBJECTS);
        if (displayW && displayH) this.setDisplaySize(displayW, displayH);

        this.objectType = 'base'; // sobreescribir en subclases
        this._used = false; // algunos objetos solo se activan una vez
    }

    /** Override: lógica al interactuar con una entidad */
    onInteract(entity) {}

    /** Marca el objeto como usado (visual grisáceo) */
    markUsed() {
        this._used = true;
        this.setAlpha(0.45);
    }

    get isUsed() { return this._used; }

    // ── Validación estática de colocación ─────────────────────────────────────
    // Cada subclase implementa su propia regla.

    /**
     * Comprueba si se puede colocar en la posición (tileX, tileY).
     * @param {Phaser.Tilemaps.TilemapLayer} layer
     * @param {number} tileX
     * @param {number} tileY
     * @returns {boolean}
     */
    static canPlace(layer, tileX, tileY) { return false; }

    /** Comprueba si el tile de abajo es suelo sólido */
    static _hasSolidBelow(layer, tileX, tileY) {
        const below = layer.getTileAt(tileX, tileY + 1);
        return below !== null && CONFIG.isSolidTileIndex(below.index);
    }

    /** Comprueba que el tile en (tileX, tileY) esté vacío (para no superponer) */
    static _isTileEmpty(layer, tileX, tileY) {
        const tile = layer.getTileAt(tileX, tileY);
        return tile === null || tile.index === CONFIG.TILE.EMPTY;
    }
}