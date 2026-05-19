// =============================================================================
// Mouse — Ratón bebé, protagonista del juego.
// Estados: idle, walking, carrying, climbing, digging, joking, crying, rescued
// =============================================================================

class Mouse extends BaseEntity {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x — posición inicial en px
     * @param {number} y
     * @param {number} direction — 1 = derecha, -1 = izquierda
     */
    constructor(scene, x, y, direction = 1) {
        const states = {
            idle: { onEnter: Mouse._idleEnter, onUpdate: Mouse._idleUpdate },
            walking: { onEnter: Mouse._walkEnter, onUpdate: Mouse._walkUpdate },
            carrying: { onEnter: Mouse._carryEnter, onUpdate: Mouse._walkUpdate },
            climbing: { onEnter: Mouse._climbEnter, onUpdate: Mouse._climbUpdate },
            digging: { onEnter: Mouse._digEnter, onUpdate: Mouse._digUpdate },
            joking: { onEnter: Mouse._jokeEnter, onUpdate: Mouse._jokeUpdate },
            crying: { onEnter: Mouse._cryEnter, onUpdate: Mouse._cryUpdate },
            rescued: { onEnter: Mouse._rescuedEnter }
        };

        super(scene, x, y, 'mouse', states, 'idle');

        this.direction = direction; // 1 = derecha, -1 = izquierda
        this.hasChips = false;
        this.hasClimbKit = false;
        this.isDigging = false;

        this.body.setSize(18, 20).setOffset(3, 4);
        this.setDisplaySize(24, 24);
        this.setFlipX(direction < 0);

        // Timer para el estado idle → walking
        this._idleTimer = 0;
        this._jokeTimer = 0;
        this._digCol = -1; // columna actual de excavación
        this._digRow = -1;

        // Referencia a la GameScene (se asigna externamente)
        this.gameScene = scene;
    }

    // ── Caída ─────────────────────────────────────────────────────────────────

    onFallDamage(_dist) {
        if (!this.sm.isAny('crying', 'rescued')) {
            this.setState('crying');
        }
    }

    // ── Salida del mapa (fondo del pozo) ─────────────────────────────────────

    update(time, delta) {
        // Si cae fuera del mapa → crying
        if (this.y > CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE + 50) {
            if (!this.sm.isAny('crying', 'rescued')) this.setState('crying');
        }
        super.update(time, delta);
    }

    // ── Interacciones externas ─────────────────────────────────────────────────

    bite() {
        if (!this.sm.isAny('crying', 'rescued')) {
            if (this.hasChips) this._dropChips();
            this.setState('crying');
        }
    }

    collectChips() {
        if (this.sm.isAny('crying', 'rescued', 'carrying')) return;
        this.hasChips = true;
        this.setState('carrying');
    }

    receiveClimbKit() {
        this.hasClimbKit = true;
    }

    startDigging() {
        if (!this.sm.isAny('crying', 'rescued', 'digging')) {
            this.setState('digging');
        }
    }

    startJoking() {
        if (!this.sm.isAny('crying', 'rescued', 'joking')) {
            this.setState('joking');
        }
    }

    rescue() {
        if (!this.sm.isAny('rescued')) {
            this.setState('rescued');
        }
    }

    // ── Estado: idle ──────────────────────────────────────────────────────────

    static _idleEnter() {
        this._idleTimer = 0;
        this.body.setVelocityX(0);
    }

    static _idleUpdate(time, delta) {
        this._idleTimer += delta;
        if (this._idleTimer >= CONFIG.MOUSE_IDLE_DURATION) {
            this.setState(this.hasChips ? 'carrying' : 'walking');
        }
    }

    // ── Estado: walking / carrying ─────────────────────────────────────────────
    // (carrying usa el mismo update que walking, solo cambia textura y velocidad y hay chips)

    static _walkEnter() {
        const tex = 'mouse';
        const size = { w: 24, h: 24 };
        this.setTexture(tex).setDisplaySize(size.w, size.h);
        this.setFlipX(this.direction < 0);
    }

    static _carryEnter() {
        this.setTexture('mouse_carry').setDisplaySize(24, 30);
        this.setFlipX(this.direction < 0);
    }

    static _walkUpdate(time, delta) {
        // Gravedad ya aplicada por Phaser Arcade Physics

        // Cambio de dirección al tocar pared
        if (this.body.blocked.left) {
            this.direction = 1;
            this.setFlipX(false);
        }
        if (this.body.blocked.right) {
            this.direction = -1;
            this.setFlipX(true);
        }

        this.body.setVelocityX(this.direction * CONFIG.MOUSE_SPEED);

        // El kit se usa al llegar al borde de una plataforma, no al chocar con una pared.
        if (this.hasClimbKit && this.body.blocked.down && this._isApproachingEdge()) {
            this.setState('climbing');
            return;
        }
    }

    // ── Estado: climbing ──────────────────────────────────────────────────────

    static _climbEnter() {
        this.body.setVelocityX(0);
        this.body.setGravityY(-CONFIG.GRAVITY); // anula gravedad mientras escala
    }

    static _climbUpdate(time, delta) {
        // Escala hacia arriba
        this.body.setVelocityY(-CONFIG.MOUSE_SPEED);

        // Cuando ya no hay pared lateral ⟹ ha llegado al borde superior → vuelve a caminar
        const blocked = this.direction > 0 ? this.body.blocked.right : this.body.blocked.left;
        if (!blocked) {
            this.hasClimbKit = false;
            this.body.setGravityY(0); // restaurar gravedad global
            this.setState(this.hasChips ? 'carrying' : 'walking');
        }
    }

    // ── Estado: digging ───────────────────────────────────────────────────────

    static _digEnter() {
        this.body.setVelocityX(0);
        this._digCol = Math.floor(this.x / CONFIG.TILE_SIZE);
        this._digRow = Math.floor((this.y + this.height / 2) / CONFIG.TILE_SIZE);
        this._digTimer = 0;
    }

    static _digUpdate(time, delta) {
        this._digTimer += delta;

        // Excavar un tile cada 200 ms
        if (this._digTimer >= 200) {
            this._digTimer = 0;
            const layer = this.gameScene.terrainLayer;
            if (layer && layer.getTileAt(this._digCol, this._digRow)) {
                layer.removeTileAt(this._digCol, this._digRow);
                this._digRow++;
            } else {
                // No hay más suelo debajo — volver a caminar y caer
                this.setState(this.hasChips ? 'carrying' : 'walking');
            }
        }
    }

    // ── Estado: joking ────────────────────────────────────────────────────────

    static _jokeEnter() {
        this._jokeTimer = 0;
        this.body.setVelocityX(0);
        // Notificar a la escena para que los pingüinos se acerquen
        if (this.gameScene && this.gameScene.events) {
            this.gameScene.events.emit('mouse:joking', this);
        }
    }

    static _jokeUpdate(time, delta) {
        this._jokeTimer += delta;
        if (this._jokeTimer >= CONFIG.JOKE_DURATION) {
            if (this.gameScene && this.gameScene.events) {
                this.gameScene.events.emit('mouse:jokeDone', this);
            }
            this.setState(this.hasChips ? 'carrying' : 'walking');
        }
    }

    // ── Estado: crying ────────────────────────────────────────────────────────

    static _cryEnter() {
        this.body.setVelocityX(0);
        this.body.setGravityY(0);
        this.setTexture('mouse_cry').setDisplaySize(24, 28);
        this.playSound('mouse_cry', { loop: true, volume: 0.4 });
        if (this.gameScene && this.gameScene.events) {
            this.gameScene.events.emit('mouse:inactive', { reason: 'crying' });
        }
    }

    static _cryUpdate() {
        // Stationary forever — stop any residual movement
        this.body.setVelocityX(0);
    }

    // ── Estado: rescued ───────────────────────────────────────────────────────

    static _rescuedEnter() {
        this.body.setVelocityX(0);
        this.setTexture('mouse_rescued').setDisplaySize(24, 24);
        this.playSound('mouse_rescued', { volume: 0.7 });
        // Notificar a la escena
        if (this.gameScene && this.gameScene.events) {
            this.gameScene.events.emit('mouse:rescued', { withChips: this.hasChips });
            this.gameScene.events.emit('mouse:inactive', { reason: 'rescued' });
        }
        // Desactivar físicas y destruir tras un momento
        this.body.enable = false;
        this.scene.time.delayedCall(600, () => this.destroy());
    }

    // ── Privado ───────────────────────────────────────────────────────────────

    _dropChips() {
        // Sueltar la bolsa de patatas en el suelo
        if (this.gameScene) {
            const chips = new ChipsObject(this.gameScene, this.x, this.y);
            this.gameScene.placeableObjects.add(chips, true);
        }
        this.hasChips = false;
        this.setTexture('mouse').setDisplaySize(24, 24);
    }

    _isApproachingEdge() {
        if (!this.gameScene || !this.gameScene.terrainLayer) return false;

        const footY = Math.floor((this.body.bottom + 1) / CONFIG.TILE_SIZE);
        const lookAheadX = this.direction > 0 ? this.body.right + 2 : this.body.left - 2;
        const tileX = Math.floor(lookAheadX / CONFIG.TILE_SIZE);
        const supportTile = this.gameScene.terrainLayer.getTileAt(tileX, footY);

        return supportTile === null || !CONFIG.isSolidTileIndex(supportTile.index);
    }
}