// =============================================================================
// BaseEntity — Clase base para todas las entidades del juego.
// Extiende Phaser.Physics.Arcade.Sprite e integra StateMachine.
// =============================================================================

class BaseEntity extends Phaser.Physics.Arcade.Sprite {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {string} texture
     * @param {object} stateDefinitions — mapa de estados para StateMachine
     * @param {string} initialState
     */
    constructor(scene, x, y, texture, stateDefinitions, initialState) {
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setDepth(CONFIG.DEPTH.ENTITIES);
        this.sm = new StateMachine(this, initialState, stateDefinitions);

        // Rastreo de caída
        this._fallStartY = y;
        this._wasOnGround = false;
        this._fallThreshold = CONFIG.FALL_SAFE_TILES * CONFIG.TILE_SIZE; // px
        this._hasFallOrigin = false;
    }

    /** Debe llamarse desde GameScene.update() */
    update(time, delta) {
        this._checkFall();
        this.sm.update(time, delta);
    }

    // ── Física de caída ────────────────────────────────────────────────────────

    /**
     * Registra cuándo el personaje deja el suelo para calcular la altura de caída.
     * Llama a onFallDamage() si la caída supera el umbral.
     */
    _checkFall() {
        const onGround = this.body.blocked.down;

        if (!onGround && this._wasOnGround) {
            // Acaba de dejar el suelo
            this._fallStartY = this.y;
            this._hasFallOrigin = true;
        }
        if (onGround && !this._wasOnGround && this._hasFallOrigin) {
            // Acaba de aterrizar
            const fallDist = this.y - this._fallStartY;
            if (fallDist > this._fallThreshold) {
                this.onFallDamage(fallDist);
            }
            this._hasFallOrigin = false;
        }
        this._wasOnGround = onGround;
    }

    /** Override en subclases para gestionar el daño por caída */
    onFallDamage(fallDistance) {}

    // ── Utilidades ────────────────────────────────────────────────────────────

    /** Cambia el estado de la máquina de estados */
    setState(name) {
        this.sm.transition(name);
        return this;
    }

    get state() { return this.sm.current; }

    /** Reproduce un sonido si está cargado */
    playSound(key, config = {}) {
        if (this.scene && this.scene.sound && this.scene.sound.get(key)) {
            this.scene.sound.play(key, config);
        }
    }

    setFallSafeTiles(numTiles) {
        this._fallThreshold = Math.max(0, numTiles) * CONFIG.TILE_SIZE;
        return this;
    }

}