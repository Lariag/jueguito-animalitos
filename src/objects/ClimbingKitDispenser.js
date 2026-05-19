// =============================================================================
// ClimbingKitDispenser — Dispensador de kits de escalada.
// El primer ratón que lo toca recibe un kit; puede dar kits a múltiples ratones.
// =============================================================================

class ClimbingKitDispenser extends PlaceableObject {
    constructor(scene, x, y) {
        super(scene, x, y, 'dispenser', 24, 32);
        this.objectType = 'dispenser';
        this.body.setSize(20, 28).setOffset(2, 4);
        this._kitsGiven = 0;
    }

    onInteract(mouse) {
        if (!mouse.active) return;
        if (!mouse.sm.isAny('walking', 'carrying', 'idle')) return;
        if (mouse.hasClimbKit) return; // ya tiene uno

        mouse.receiveClimbKit();
        this._kitsGiven++;

        // Parpadeo visual como feedback
        this.scene.tweens.add({
            targets: this,
            alpha: 0.3,
            duration: 80,
            yoyo: true,
            repeat: 2
        });
    }

    static canPlace(layer, tileX, tileY) {
        return PlaceableObject._hasSolidBelow(layer, tileX, tileY) &&
            PlaceableObject._isTileEmpty(layer, tileX, tileY);
    }
}