// =============================================================================
// Trampoline — Cama elástica. Hace rebotar entidades y objetos.
// =============================================================================

class Trampoline extends PlaceableObject {
    constructor(scene, x, y) {
        super(scene, x, y, 'trampoline', 48, 16);
        this.objectType = 'trampoline';
        // Ajustar el collider al centro de la tela
        this.body.setSize(44, 8).setOffset(2, 4);
    }

    onInteract(entity) {
        if (!entity || !entity.body || !entity.active) return;

        const incomingVY = entity.body.velocity.y;
        // Solo rebotar si viene cayendo (velocidad positiva hacia abajo)
        if (incomingVY <= 0) return;

        // Reproducir sonido
        if (this.scene.sound.get('trampoline_boing')) {
            this.scene.sound.play('trampoline_boing', { volume: 0.6 });
        }

        // Invertir la velocidad vertical (conserva energía)
        entity.body.setVelocityY(-incomingVY * CONFIG.TRAMPOLINE_RESTITUTION);

        // Animación de compresión
        this.setTexture('trampoline_bounce');
        this.scene.time.delayedCall(150, () => {
            if (this.active) this.setTexture('trampoline');
        });

        // Si no tiene velocidad horizontal, después del primer rebote el ratón se baja
        if (entity instanceof Mouse && Math.abs(entity.body.velocity.x) < 5) {
            this.scene.time.delayedCall(600, () => {
                if (entity.active && entity.sm.isAny('walking', 'carrying')) {
                    entity.direction = Phaser.Math.Between(0, 1) ? 1 : -1;
                }
            });
        }
    }

    static canPlace(layer, tileX, tileY) {
        return PlaceableObject._hasSolidBelow(layer, tileX, tileY) &&
            PlaceableObject._isTileEmpty(layer, tileX, tileY);
    }
}