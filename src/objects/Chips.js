// =============================================================================
// ChipsObject — Bolsa de patatas fritas recogible.
// Cuando un ratón la toca, la recoge y pasa a estado 'carrying'.
// =============================================================================

class ChipsObject extends PlaceableObject {
    constructor(scene, x, y) {
        super(scene, x, y, 'chips_bag', 20, 24);
        this.objectType = 'chips';
        // La bolsa cae por gravedad hasta el suelo
        this.body.setStatic(false);
        this.body.setSize(16, 20);
    }

    onInteract(mouse) {
        if (this.isUsed || !mouse.active) return;
        if (!mouse.sm.isAny('walking', 'carrying', 'idle')) return;
        if (mouse.hasChips) return;

        this.markUsed();
        mouse.collectChips();
        // Destruir tras breve delay visual
        this.scene.time.delayedCall(100, () => this.destroy());
    }

    static canPlace(layer, tileX, tileY) {
        // Válido en cualquier posición libre (cae por gravedad)
        return PlaceableObject._isTileEmpty(layer, tileX, tileY);
    }
}