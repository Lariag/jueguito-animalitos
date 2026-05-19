// =============================================================================
// MenuScene — Pantalla principal
// =============================================================================

class MenuScene extends Phaser.Scene {
    constructor() { super({ key: 'MenuScene' }); }

    create() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;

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
        this._makeButton(W / 2, H * 0.54, '▶  Jugar', () => {
            this.scene.start('LevelSelectScene');
        });

        this._makeButton(W / 2, H * 0.66, '🎲  Modo Procedural', () => {
            this.scene.start('ProceduralScene');
        });

        // Versión
        this.add.text(W - 10, H - 10, 'v0.1.0', {
            fontFamily: 'monospace',
            fontSize: 13,
            color: '#556677'
        }).setOrigin(1, 1);
    }

    _makeButton(x, y, label, onClick) {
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
    }

    _playClick() {
        if (this.sound.get('ui_click')) this.sound.play('ui_click', { volume: 0.6 });
    }
}