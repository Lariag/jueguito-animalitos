// =============================================================================
// MenuScene — Pantalla principal
// =============================================================================

class MenuScene extends Phaser.Scene {
    constructor() { super({ key: 'MenuScene' }); }

    create() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;

        this._createTooltip();

        // Fondo
        this.add.image(W / 2, H / 2, 'menu_bg').setDisplaySize(W, H);

        // Título
        this.add.text(W / 2, H * 0.28, 'JueguitoOnlain', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 46,
            color: '#FFDD44',
            stroke: '#442200',
            strokeThickness: 6,
            shadow: { offsetX: 3, offsetY: 3, color: '#000000', blur: 4, fill: true }
        }).setOrigin(0.5);

        this.add.text(W / 2, H * 0.38, '🐭 ¡Salva a los ratoncitos! 🐭', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 18,
            color: '#FFBBBB'
        }).setOrigin(0.5);

        // Botones
        this._makeButton(W / 2, H * 0.54, '▶  Jugar', 'Ir a la seleccion de niveles prefijados.', () => {
            this.scene.start('LevelSelectScene');
        });

        this._makeButton(W / 2, H * 0.66, '🎲  Modo Procedural', 'Configurar y generar un nivel aleatorio.', () => {
            this.scene.start('ProceduralScene');
        });

        // Versión
        this.add.text(W - 10, H - 10, 'v0.1.0', {
            fontFamily: 'monospace',
            fontSize: 13,
            color: '#556677'
        }).setOrigin(1, 1);
    }

    _makeButton(x, y, label, tooltip, onClick) {
        const btn = this.add.image(x, y, 'btn_normal').setDisplaySize(220, 52).setInteractive({ useHandCursor: true });

        const text = this.add.text(x, y, label, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 16,
            color: '#EEEEFF'
        }).setOrigin(0.5);

        btn.on('pointerover', () => {
            btn.setTexture('btn_hover');
            text.setColor('#FFFFFF');
        });
        btn.on('pointerout', () => {
            btn.setTexture('btn_normal');
            text.setColor('#EEEEFF');
        });
        btn.on('pointerdown', () => {
            this._playClick();
            onClick();
        });

        this._attachTooltip(btn, tooltip);
        this._attachTooltip(text, tooltip);
    }

    _playClick() {
        if (this.sound.get('ui_click')) this.sound.play('ui_click', { volume: 0.6 });
    }

    _createTooltip() {
        this._tooltipBg = this.add.rectangle(0, 0, 280, 44, 0x000000, 0.82)
            .setStrokeStyle(2, 0xFFE08A)
            .setDepth(1000)
            .setVisible(false);
        this._tooltipText = this.add.text(0, 0, '', {
            fontFamily: 'monospace',
            fontSize: 13,
            color: '#FFF6CC',
            align: 'center'
        }).setOrigin(0.5).setDepth(1001).setVisible(false);
    }

    _attachTooltip(target, text) {
        if (!target || !text) return;
        if (target.setInteractive) {
            target.setInteractive({ useHandCursor: true });
        }
        target.on('pointerover', (pointer) => this._showTooltip(pointer, text));
        target.on('pointermove', (pointer) => this._showTooltip(pointer, text));
        target.on('pointerout', () => this._hideTooltip());
    }

    _showTooltip(pointer, text) {
        this._tooltipText.setText(text);
        const bounds = this._tooltipText.getBounds();
        this._tooltipBg.setSize(bounds.width + 24, bounds.height + 16);
        this._tooltipBg.setPosition(pointer.x, pointer.y - 34).setVisible(true);
        this._tooltipText.setPosition(pointer.x, pointer.y - 34).setVisible(true);
    }

    _hideTooltip() {
        this._tooltipBg.setVisible(false);
        this._tooltipText.setVisible(false);
    }
}