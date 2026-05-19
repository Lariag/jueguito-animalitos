// =============================================================================
// Microphone — Micrófono + taburete. El ratón cuenta un chiste.
// Tiene cooldown tras clausurarse.
// =============================================================================

class Microphone extends PlaceableObject {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {Function} onCooldownStart — callback al clausurarse
     */
    constructor(scene, x, y, onCooldownStart) {
        super(scene, x, y, 'microphone', 16, 32);
        this.objectType = 'microphone';
        this.body.setSize(14, 28).setOffset(1, 4);
        this._activated = false;
        this._onCooldownStart = onCooldownStart;

        // Añadir el taburete como sprite decorativo
        this._stool = scene.add.image(x + 10, y + 10, 'stool').setDisplaySize(20, 16).setDepth(CONFIG.DEPTH.OBJECTS - 1);
    }

    onInteract(mouse) {
        if (this._activated || !mouse.active) return;
        if (!mouse.sm.isAny('walking', 'carrying', 'idle')) return;

        this._activated = true;
        mouse.startJoking();

        // Escuchar cuando el chiste termina
        const onJokeDone = () => {
            this._clausurate();
        };
        this.scene.events.once('mouse:jokeDone', onJokeDone);
    }

    _clausurate() {
        this.setTexture('microphone_used');
        this.markUsed();
        if (this._stool) this._stool.setAlpha(0.45);
        if (this._onCooldownStart) this._onCooldownStart();
        this.scene.time.delayedCall(120, () => {
            if (this.active) this.destroy();
        });
    }

    destroy(fromScene) {
        if (this._stool && this._stool.active) this._stool.destroy();
        super.destroy(fromScene);
    }

    static canPlace(layer, tileX, tileY) {
        return PlaceableObject._hasSolidBelow(layer, tileX, tileY) &&
            PlaceableObject._isTileEmpty(layer, tileX, tileY);
    }
}