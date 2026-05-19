// =============================================================================
// main.js — Punto de entrada. Crea la instancia de Phaser.Game.
// Todas las escenas y clases ya están cargadas por los <script> de index.html.
// =============================================================================

const game = new Phaser.Game({
    type: Phaser.AUTO,
    width: CONFIG.WIDTH,
    height: CONFIG.HEIGHT,
    backgroundColor: '#1a1a3e',

    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: CONFIG.GRAVITY },
            debug: false
        }
    },

    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },

    scene: [
    BootScene,
    PreloadScene,
    MenuScene,
    LevelSelectScene,
    GameScene,
    UIScene,
    ProceduralScene
  ]
});

window.game = game;