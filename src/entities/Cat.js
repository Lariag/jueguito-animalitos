// =============================================================================
// Cat — Gato bebé, enemigo estático de zona.
// Estados: sitting, walking, jumping, stunned, biting
// =============================================================================

class Cat extends BaseEntity {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x   — posición central en px
     * @param {number} y
     */
    constructor(scene, x, y) {
        const states = {
            sitting: { onEnter: Cat._sitEnter, onUpdate: Cat._sitUpdate },
            walking: { onEnter: Cat._walkEnter, onUpdate: Cat._walkUpdate },
            jumping: { onEnter: Cat._jumpEnter, onUpdate: Cat._jumpUpdate },
            stunned: { onEnter: Cat._stunEnter, onUpdate: Cat._stunUpdate },
            biting: { onEnter: Cat._biteEnter, onUpdate: Cat._biteUpdate }
        };

        super(scene, x, y, 'cat', states, 'sitting');

        this.zoneCenter = x;
        this.direction = Phaser.Math.Between(0, 1) ? 1 : -1;

        this.body.setSize(28, 28).setOffset(2, 4);
        this.setDisplaySize(32, 32);

        this._stateTimer = 0;
        this._nextSitDur = this._randomSitDur();

        this.gameScene = scene;
    }

    // ── Actualización principal ───────────────────────────────────────────────

    update(time, delta) {
        // Detectar ratón cercano (tiene prioridad)
        if (!this.sm.isAny('biting', 'stunned')) {
            const mouse = this._findNearestMouse();
            if (mouse) {
                this._targetMouse = mouse;
                this.setState('biting');
                return;
            }
        }
        super.update(time, delta);
    }

    // ── Estado: sitting ───────────────────────────────────────────────────────

    static _sitEnter() {
        this._stateTimer = 0;
        this._nextSitDur = this._randomSitDur();
        this.body.setVelocityX(0);
    }

    static _sitUpdate(time, delta) {
        this._stateTimer += delta;
        if (this._stateTimer >= this._nextSitDur) {
            // 20% de probabilidad de intentar saltar; 80% de caminar
            this.setState(Math.random() < 0.2 ? 'jumping' : 'walking');
        }
    }

    // ── Estado: walking ───────────────────────────────────────────────────────

    static _walkEnter() {
        this._stateTimer = 0;
        this.setFlipX(this.direction < 0);
    }

    static _walkUpdate(time, delta) {
        this._stateTimer += delta;

        // Mantenerse dentro de la zona
        const dist = this.x - this.zoneCenter;
        if (Math.abs(dist) >= CONFIG.CAT_ZONE_RADIUS) {
            this.direction = dist > 0 ? -1 : 1;
            this.setFlipX(this.direction < 0);
        }

        // Cambio de dirección en paredes físicas
        if (this.body.blocked.left) { this.direction = 1;
            this.setFlipX(false); }
        if (this.body.blocked.right) { this.direction = -1;
            this.setFlipX(true); }

        this.body.setVelocityX(this.direction * CONFIG.CAT_WALK_SPEED);

        if (this._stateTimer >= CONFIG.CAT_WALK_DURATION) {
            this.setState('sitting');
        }
    }

    // ── Estado: jumping (intento cómico) ─────────────────────────────────────

    static _jumpEnter() {
        this._stateTimer = 0;
        this.body.setVelocityY(-200);
        this.body.setVelocityX(this.direction * 40);
    }

    static _jumpUpdate(time, delta) {
        // Cuando aterriza, pasa a stunned
        if (this.body.blocked.down && this._stateTimer > 100) {
            this.setState('stunned');
        }
        this._stateTimer += delta;
    }

    // ── Estado: stunned ───────────────────────────────────────────────────────

    static _stunEnter() {
        this._stateTimer = 0;
        this.body.setVelocityX(0);
        this.setTint(0xFFFF88);
    }

    static _stunUpdate(time, delta) {
        this._stateTimer += delta;
        if (this._stateTimer >= CONFIG.CAT_STUN_DURATION) {
            this.clearTint();
            this.setState('sitting');
        }
    }

    // ── Estado: biting ────────────────────────────────────────────────────────

    static _biteEnter() {
        this._stateTimer = 0;
        this.body.setVelocityX(0);
        this.setTint(0xFF6666);

        if (this._targetMouse) {
            this._targetMouse.bite();
            this.playSound('cat_bite', { volume: 0.6 });
        }
    }

    static _biteUpdate(time, delta) {
        this._stateTimer += delta;
        if (this._stateTimer >= CONFIG.CAT_BITE_DURATION) {
            this.clearTint();
            this._targetMouse = null;
            this.setState('sitting');
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    _findNearestMouse() {
        if (!this.gameScene || !this.gameScene.mice) return null;
        const mice = this.gameScene.mice.getChildren();
        const r2 = CONFIG.CAT_DETECT_RADIUS * CONFIG.CAT_DETECT_RADIUS;

        let nearest = null;
        let minDist = Infinity;

        for (const mouse of mice) {
            if (!mouse.active) continue;
            if (mouse.sm.isAny('crying', 'rescued')) continue;
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < r2 && d2 < minDist) {
                minDist = d2;
                nearest = mouse;
            }
        }
        return nearest;
    }

    _randomSitDur() {
        return Phaser.Math.Between(CONFIG.CAT_SIT_MIN, CONFIG.CAT_SIT_MAX);
    }
}