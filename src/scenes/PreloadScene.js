// =============================================================================
// PreloadScene — Carga todos los assets reales (sobreescribe placeholders de Boot).
// Si un fichero no existe, el placeholder de BootScene permanece sin errores.
// =============================================================================

class PreloadScene extends Phaser.Scene {
    constructor() { super({ key: 'PreloadScene' }); }

    preload() {
        this._setupProgressBar();

        // Ignorar errores de carga de ficheros faltantes (usará placeholder de Boot)
        this.load.on('loaderror', (file) => {
            console.warn(`PreloadScene: asset no encontrado — "${file.src}" (usando placeholder)`);
        });

        // ── Tileset ──────────────────────────────────────────────────────────────
        this.load.image('tiles', 'assets/images/tileset.png');

        // ── Entidades ─────────────────────────────────────────────────────────────
        this.load.image('mouse', 'assets/images/mouse_walk.png');
        this.load.image('mouse_cry', 'assets/images/mouse_cry.png');
        this.load.image('mouse_carry', 'assets/images/mouse_carry.png');
        this.load.image('mouse_rescued', 'assets/images/mouse_rescued.png');
        this.load.image('cat', 'assets/images/cat_sit.png');
        this.load.image('penguin', 'assets/images/penguin_fly.png');

        // ── Objetos colocables ────────────────────────────────────────────────────
        this.load.image('trampoline', 'assets/images/trampoline.png');
        this.load.image('trampoline_bounce', 'assets/images/trampoline_bounce.png');
        this.load.image('dispenser', 'assets/images/dispenser.png');
        this.load.image('nail_sharpener', 'assets/images/nail_sharpener.png');
        this.load.image('ball', 'assets/images/ball.png');
        this.load.image('microphone', 'assets/images/microphone.png');
        this.load.image('stool', 'assets/images/stool.png');
        this.load.image('microphone_used', 'assets/images/microphone_used.png');
        this.load.image('chips_bag', 'assets/images/chips_bag.png');

        // ── UI ────────────────────────────────────────────────────────────────────
        this.load.image('menu_bg', 'assets/images/ui_menu_bg.png');
        this.load.image('ui_panel_bottom', 'assets/images/ui_panel_bottom.png');
        this.load.image('ui_panel_top', 'assets/images/ui_panel_top.png');
        this.load.image('btn_normal', 'assets/images/ui_button_normal.png');
        this.load.image('btn_hover', 'assets/images/ui_button_hover.png');
        this.load.image('ui_slot', 'assets/images/ui_slot.png');
        this.load.image('ui_slot_selected', 'assets/images/ui_slot_selected.png');

        // ── Sonidos ──────────────────────────────────────────────────────────────
        // (Los sonidos se cargan condicionalmente; sin ellos el juego funciona igualmente)
        this._loadAudioSafe('mouse_step', 'assets/sounds/mouse_step');
        this._loadAudioSafe('mouse_cry', 'assets/sounds/mouse_cry');
        this._loadAudioSafe('mouse_rescued', 'assets/sounds/mouse_rescued');
        this._loadAudioSafe('cat_meow_idle', 'assets/sounds/cat_meow_idle');
        this._loadAudioSafe('cat_bite', 'assets/sounds/cat_meow_bite');
        this._loadAudioSafe('trampoline_boing', 'assets/sounds/trampoline_bounce');
        this._loadAudioSafe('place_ok', 'assets/sounds/place_object');
        this._loadAudioSafe('place_error', 'assets/sounds/place_invalid');
        this._loadAudioSafe('ui_click', 'assets/sounds/ui_click');
        this._loadAudioSafe('ui_victory', 'assets/sounds/ui_victory');
        this._loadAudioSafe('ui_defeat', 'assets/sounds/ui_defeat');
        this._loadAudioSafe('music_game', 'assets/sounds/music_game_01');
        this._loadAudioSafe('music_menu', 'assets/sounds/music_menu');
    }

    create() {
        this.scene.start('MenuScene');
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    _loadAudioSafe(key, basePath) {
        // Carga OGG + MP3; Phaser elige el mejor según el navegador
        this.load.audio(key, [basePath + '.ogg', basePath + '.mp3']);
    }

    _setupProgressBar() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;
        const cx = W / 2;
        const cy = H / 2;

        const bg = this.add.rectangle(cx, cy, W, H, 0x111122);

        // Marco
        const barW = 400;
        const barH = 28;
        const barX = cx - barW / 2;
        const barY = cy - barH / 2;

        this.add.rectangle(cx, cy, barW + 4, barH + 4, 0x334477);
        const bar = this.add.rectangle(barX, cy, 0, barH, 0x5577FF).setOrigin(0, 0.5);

        const label = this.add.text(cx, cy - 40, 'Cargando…', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 14,
            color: '#CCDDFF'
        }).setOrigin(0.5);

        const pct = this.add.text(cx, cy + 30, '0%', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 10,
            color: '#8899CC'
        }).setOrigin(0.5);

        this.load.on('progress', (value) => {
            bar.width = barW * value;
            pct.setText(Math.floor(value * 100) + '%');
        });
    }
}