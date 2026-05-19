// =============================================================================
// NailSharpener — Afilador de uñas. El ratón que lo toca excava hacia abajo.
// =============================================================================

class NailSharpener extends PlaceableObject {
    constructor(scene, x, y) {
        super(scene, x, y, 'nail_sharpener', 24, 24);
        this.objectType = 'nail_sharpener';
        this.body.setSize(20, 20).setOffset(2, 4);
        this._activated = false;
    }

    onInteract(mouse) {
        if (this._activated || !mouse.active) return;
        if (!mouse.sm.isAny('walking', 'carrying', 'idle')) return;

        this._activated = true;
        mouse.startDigging();
        this.markUsed();
    }

    static canPlace(layer, tileX, tileY) {
        return PlaceableObject._hasSolidBelow(layer, tileX, tileY) &&
            PlaceableObject._isTileEmpty(layer, tileX, tileY);
    }
}