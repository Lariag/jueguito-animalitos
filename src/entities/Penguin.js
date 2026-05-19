// =============================================================================
// Penguin — Pingüino con jetpack. Aparece periódicamente.
// Estados: flying_in, grabbing, transporting, releasing, flying_out, listening
// =============================================================================

class Penguin extends BaseEntity {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} targetX — posición X del objetivo
     * @param {number} targetY — posición Y del objetivo
     * @param {BaseEntity|null} targetEntity — entidad que va a molestar (null = ir a escuchar)
     * @param {boolean} listening — si es true, va a escuchar un chiste
     */
    constructor(scene, targetX, targetY, targetEntity, listening = false) {
        // Spawnear fuera de pantalla por la derecha
        const startX = CONFIG.WIDTH + 60;
        const startY = Phaser.Math.Between(80, CONFIG.HEIGHT * 0.5);

        const states = {
            flying_in: { onEnter: Penguin._flyInEnter, onUpdate: Penguin._flyInUpdate },
            grabbing: { onEnter: Penguin._grabEnter, onUpdate: Penguin._grabUpdate },
            transporting: { onEnter: Penguin._transportEnter, onUpdate: Penguin._transportUpdate },
            releasing: { onEnter: Penguin._releaseEnter, onUpdate: Penguin._releaseUpdate },
            flying_out: { onEnter: Penguin._flyOutEnter, onUpdate: Penguin._flyOutUpdate },
            listening: { onEnter: Penguin._listenEnter, onUpdate: Penguin._listenUpdate }
        };

        super(scene, startX, startY, 'penguin', states, 'flying_in');

        this.targetX = targetX;
        this.targetY = targetY;
        this.targetEntity = targetEntity;
        this.isListening = listening;

        this.body.setGravityY(-CONFIG.GRAVITY); // el pingüino vuela, no cae
        this.body.setSize(24, 36).setOffset(4, 4);
        this.setDisplaySize(32, 40);
        this.setDepth(CONFIG.DEPTH.ENTITIES + 5);

        this._stateTimer = 0;
        this._dropX = 0;
        this._dropY = 0;
        this.gameScene = scene;
    }

    // ── Estado: flying_in ─────────────────────────────────────────────────────

    static _flyInEnter() {
        this._stateTimer = 0;
    }

    static _flyInUpdate(time, delta) {
        const dx = this.targetX - this.x;
        const dy = this.targetY - 60 - this.y; // apunta ligeramente por encima

        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 20) {
            this.setState(this.isListening ? 'listening' : 'grabbing');
            return;
        }

        const speed = CONFIG.PENGUIN_SPEED;
        this.body.setVelocityX((dx / dist) * speed);
        this.body.setVelocityY((dy / dist) * speed);
        this.setFlipX(dx < 0);
    }

    // ── Estado: grabbing ─────────────────────────────────────────────────────

    static _grabEnter() {
        this._stateTimer = 0;
        this.body.setVelocity(0, 0);

        // Deshabilitar la física del objetivo (va pegado al pingüino)
        if (this.targetEntity && this.targetEntity.body) {
            this.targetEntity.body.enable = false;
        }
        this.playSound('penguin_grab', { volume: 0.5 });
    }

    static _grabUpdate(time, delta) {
        this._stateTimer += delta;

        // Mantener el objetivo pegado abajo
        if (this.targetEntity && this.targetEntity.active) {
            this.targetEntity.setPosition(this.x, this.y + 36);
        }

        if (this._stateTimer > 400) {
            // Elegir destino aleatorio en el nivel
            this._dropX = Phaser.Math.Between(60, CONFIG.WIDTH - 60);
            this._dropY = Phaser.Math.Between(60, CONFIG.HEIGHT * 0.4);
            this.setState('transporting');
        }
    }

    // ── Estado: transporting ─────────────────────────────────────────────────

    static _transportEnter() {
        this._stateTimer = 0;
    }

    static _transportUpdate(time, delta) {
        const dx = this._dropX - this.x;
        const dy = this._dropY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 20) {
            this.setState('releasing');
            return;
        }

        const speed = CONFIG.PENGUIN_SPEED;
        this.body.setVelocityX((dx / dist) * speed);
        this.body.setVelocityY((dy / dist) * speed * 0.5);
        this.setFlipX(dx < 0);

        // Mantener objetivo pegado
        if (this.targetEntity && this.targetEntity.active) {
            this.targetEntity.setPosition(this.x, this.y + 36);
        }
    }

    // ── Estado: releasing ─────────────────────────────────────────────────────

    static _releaseEnter() {
        this.body.setVelocity(0, 0);

        if (this.targetEntity && this.targetEntity.active) {
            // Restaurar física y soltar
            this.targetEntity.body.enable = true;
            this.targetEntity.body.setVelocity(0, 0);
        }
        this.targetEntity = null;
    }

    static _releaseUpdate(time, delta) {
        this.setState('flying_out');
    }

    // ── Estado: flying_out ────────────────────────────────────────────────────

    static _flyOutEnter() {
        this._stateTimer = 0;
    }

    static _flyOutUpdate(time, delta) {
        this._stateTimer += delta;
        this.body.setVelocityX(CONFIG.PENGUIN_SPEED * 1.5);
        this.body.setVelocityY(-50);

        // Fuera de pantalla → destruir
        if (this.x > CONFIG.WIDTH + 100 || this._stateTimer > 5000) {
            if (this.gameScene) {
                this.gameScene.events.emit('penguin:done');
            }
            this.destroy();
        }
    }

    // ── Estado: listening ─────────────────────────────────────────────────────

    static _listenEnter() {
        this._stateTimer = 0;
        this.body.setVelocity(0, 0);
    }

    static _listenUpdate(time, delta) {
        this._stateTimer += delta;
        // El evento 'mouse:jokeDone' lo recibe la GameScene y llama a penguin.setState('flying_out')
    }
}