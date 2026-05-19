// =============================================================================
// Ball — Pelota. Rueda, interactúa con gatos y redirige ratones.
// Tiene cooldown si cae al vacío.
// =============================================================================

class Ball extends PlaceableObject {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {Function} onCooldownStart — callback al caer al vacío
     */
    constructor(scene, x, y, onCooldownStart) {
        super(scene, x, y, 'ball', 20, 20);
        this.objectType = 'ball';

        // La pelota tiene física dinámica (no estática)
        this.body.setStatic(false);
        this.body.setCircle(9, 1, 1);
        this.body.setBounce(0.4);
        this.body.setFriction(0.8);

        this._onCooldownStart = onCooldownStart;
        this._catInteracted = false;

        // Iniciar con pequeña velocidad aleatoria lateral
        this.body.setVelocityX(Phaser.Math.Between(-30, 30));
    }

    update(time, delta) {
        // Caída fuera del mapa → activar cooldown
        if (this.y > CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE + 40) {
            if (this._onCooldownStart) this._onCooldownStart();
            this.destroy();
            return;
        }

        // Detectar gato cercano para que la lance
        if (!this._catInteracted && this.scene && this.scene.cats) {
            const cats = this.scene.cats.getChildren();
            for (const cat of cats) {
                if (!cat.active) continue;
                const dx = cat.x - this.x;
                const dy = cat.y - this.y;
                if (dx * dx + dy * dy < CONFIG.BALL_DETECT_RADIUS * CONFIG.BALL_DETECT_RADIUS) {
                    this._catThrow(cat);
                    break;
                }
            }
        }
    }

    /** El gato lanza la pelota hacia el lado opuesto */
    _catThrow(cat) {
        this._catInteracted = true;
        const throwDir = -cat.direction;
        this.body.setVelocityX(throwDir * 180);
        this.body.setVelocityY(-120);

        // Reset tras un segundo para que pueda volver a interactuar con otro gato
        this.scene.time.delayedCall(2000, () => { this._catInteracted = false; });
    }

    /** Interacción con ratón: cambia su dirección */
    onInteract(entity) {
        if (entity instanceof Mouse && entity.active) {
            if (!entity.sm.isAny('crying', 'rescued')) {
                entity.direction *= -1;
                entity.setFlipX(entity.direction < 0);
            }
        }
    }

    static canPlace(layer, tileX, tileY) {
        // Puede colocarse en cualquier posición libre (cae por gravedad)
        return PlaceableObject._isTileEmpty(layer, tileX, tileY);
    }
}