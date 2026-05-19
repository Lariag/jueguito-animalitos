// =============================================================================
// LevelSelectScene — Selección de nivel
// =============================================================================

class LevelSelectScene extends Phaser.Scene {
    constructor() { super({ key: 'LevelSelectScene' }); }

    create() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;

        this._createTooltip();

        this.add.image(W / 2, H / 2, 'menu_bg').setDisplaySize(W, H).setAlpha(0.85);

        this.add.text(W / 2, 60, 'Selecciona un nivel', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 28,
            color: '#FFDD44'
        }).setOrigin(0.5);

        const startY = 160;
        const gap = 160;

        LEVELS.forEach((level, i) => {
            this._makeLevelCard(W / 2, startY + i * gap, level);
        });

        // Botón volver
        const back = this.add.text(60, H - 40, '← Volver', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 16,
            color: '#AABBCC'
        }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });

        back.on('pointerover', () => back.setColor('#FFFFFF'));
        back.on('pointerout', () => back.setColor('#AABBCC'));
        back.on('pointerdown', () => this.scene.start('MenuScene'));
        this._attachTooltip(back, 'Volver al menu principal.');
    }

    _makeLevelCard(x, y, level) {
        const W_CARD = 700;
        const H_CARD = 130;

        // Fondo de la tarjeta
        const card = this.add.rectangle(x, y, W_CARD, H_CARD, 0x1a2050, 0.9)
            .setStrokeStyle(2, 0x4455AA)
            .setInteractive({ useHandCursor: true });

        // Nombre
        this.add.text(x - W_CARD / 2 + 20, y - 40, level.nombre, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 18,
            color: '#FFEE88'
        });

        // Descripción
        this.add.text(x - W_CARD / 2 + 20, y - 10, level.descripcion, {
            fontFamily: 'monospace',
            fontSize: 14,
            color: '#AABBDD',
            wordWrap: { width: W_CARD - 40 }
        });

        // Condición
        const cond = `🐭 Salva ${level.condicion.ratonesSalvados}/${level.ratones}  ` +
            `🥔 Con ${level.condicion.conPatata} patatas`;
        this.add.text(x - W_CARD / 2 + 20, y + 35, cond, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 13,
            color: '#88DDAA'
        });

        card.on('pointerover', () => {
            card.setFillStyle(0x2a3580);
            card.setStrokeStyle(2, 0x8899FF);
        });
        card.on('pointerout', () => {
            card.setFillStyle(0x1a2050);
            card.setStrokeStyle(2, 0x4455AA);
        });
        card.on('pointerdown', () => {
            this.scene.start('GameScene', { level });
        });

        this._attachTooltip(card, `Jugar ${level.nombre}. Objetivo: salvar ${level.condicion.ratonesSalvados} ratones con ${level.condicion.conPatata} patatas.`);
    }

    _createTooltip() {
        this._tooltipBg = this.add.rectangle(0, 0, 520, 46, 0x000000, 0.82)
            .setStrokeStyle(2, 0xFFE08A)
            .setDepth(1000)
            .setVisible(false);
        this._tooltipText = this.add.text(0, 0, '', {
            fontFamily: 'monospace',
            fontSize: 13,
            color: '#FFF6CC',
            align: 'center',
            wordWrap: { width: 480 }
        }).setOrigin(0.5).setDepth(1001).setVisible(false);
    }

    _attachTooltip(target, text) {
        if (!target || !text) return;
        target.on('pointerover', (pointer) => this._showTooltip(pointer, text));
        target.on('pointermove', (pointer) => this._showTooltip(pointer, text));
        target.on('pointerout', () => this._hideTooltip());
    }

    _showTooltip(pointer, text) {
        this._tooltipText.setText(text);
        const bounds = this._tooltipText.getBounds();
        this._tooltipBg.setSize(Math.max(220, bounds.width + 24), bounds.height + 16);
        this._tooltipBg.setPosition(pointer.x, pointer.y - 32).setVisible(true);
        this._tooltipText.setPosition(pointer.x, pointer.y - 32).setVisible(true);
    }

    _hideTooltip() {
        this._tooltipBg.setVisible(false);
        this._tooltipText.setVisible(false);
    }
}