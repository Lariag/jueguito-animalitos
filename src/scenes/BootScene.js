// =============================================================================
// BootScene — Primera escena que ejecuta Phaser.
// Genera texturas placeholder para TODAS las entidades y objetos del juego.
// Si PreloadScene carga assets reales, los sobreescribirá.
// =============================================================================

class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    create() {
        this._createTileset();
        this._createEntityTextures();
        this._createObjectTextures();
        this._createUITextures();
        this._createVFXTextures();
        this.scene.start('PreloadScene');
    }

    // ── Tileset (64×16: 4 tiles × 16px) ────────────────────────────────────────
    _createTileset() {
        const c = this._canvas(64, 16);
        const ctx = c.ctx;

        // Tile 0 — Terreno (marrón oscuro)
        ctx.fillStyle = '#6B4226';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#5A3520';
        ctx.fillRect(0, 0, 16, 2); // borde superior oscuro
        ctx.fillStyle = '#7D5030';
        ctx.fillRect(0, 2, 16, 3); // franja media

        // Tile 1 — Zona inicio (verde claro)
        ctx.fillStyle = '#90EE90';
        ctx.fillRect(16, 0, 16, 16);
        ctx.fillStyle = '#50BB50';
        ctx.fillRect(16, 0, 16, 2);

        // Tile 2 — Madriguera (rojo oscuro con arco)
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(32, 0, 16, 16);
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(40, 16, 5, Math.PI, 0, false);
        ctx.fill();

        // Tile 3 — Pared de fondo (beige/ladrillo)
        ctx.fillStyle = '#D2B48C';
        ctx.fillRect(48, 0, 16, 16);
        ctx.fillStyle = '#BFA070';
        ctx.fillRect(48, 0, 8, 7);
        ctx.fillRect(56, 8, 8, 7);
        ctx.strokeStyle = '#C4A882';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(48, 0, 16, 8);
        ctx.strokeRect(48, 8, 16, 8);

        this.textures.addCanvas('tiles', c.canvas);
    }

    // ── Texturas de entidades ───────────────────────────────────────────────────
    _createEntityTextures() {
        // Ratón (gris con orejitas y ojos)
        this._makeTex('mouse', 24, 24, (ctx) => {
            ctx.fillStyle = '#AAAAAA';
            ctx.fillRect(2, 6, 20, 16); // cuerpo
            ctx.fillStyle = '#BBBBBB';
            ctx.beginPath();
            ctx.ellipse(7, 7, 5, 6, -0.3, 0, Math.PI * 2); // oreja izq
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(17, 7, 5, 6, 0.3, 0, Math.PI * 2); // oreja dcha
            ctx.fill();
            ctx.fillStyle = '#222222';
            ctx.beginPath();
            ctx.arc(8, 12, 2, 0, Math.PI * 2); // ojo izq
            ctx.fill();
            ctx.beginPath();
            ctx.arc(16, 12, 2, 0, Math.PI * 2); // ojo dcha
            ctx.fill();
            ctx.fillStyle = '#FF9999';
            ctx.beginPath();
            ctx.arc(12, 16, 2, 0, Math.PI * 2); // nariz
            ctx.fill();
        });

        // Ratón llorando
        this._makeTex('mouse_cry', 24, 28, (ctx) => {
            ctx.fillStyle = '#AAAAAA';
            ctx.fillRect(2, 6, 20, 16);
            ctx.fillStyle = '#BBBBBB';
            ctx.beginPath();
            ctx.ellipse(7, 7, 5, 6, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(17, 7, 5, 6, 0.3, 0, Math.PI * 2);
            ctx.fill();
            // Ojos cerrados (líneas)
            ctx.strokeStyle = '#222222';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(6, 12);
            ctx.lineTo(10, 12);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(14, 12);
            ctx.lineTo(18, 12);
            ctx.stroke();
            // Lágrimas (azul claro)
            ctx.fillStyle = '#88CCFF';
            ctx.beginPath();
            ctx.ellipse(8, 17, 2, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(16, 17, 2, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        });

        // Ratón rescatado
        this._makeTex('mouse_rescued', 24, 24, (ctx) => {
            ctx.fillStyle = '#90EE90';
            ctx.fillRect(2, 6, 20, 16);
            ctx.fillStyle = '#222222';
            ctx.beginPath();
            ctx.arc(9, 12, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(15, 12, 2, 0, Math.PI * 2);
            ctx.fill();
            // Sonrisa
            ctx.strokeStyle = '#222222';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(12, 14, 4, 0, Math.PI, false);
            ctx.stroke();
        });

        // Ratón con patata (más alto)
        this._makeTex('mouse_carry', 24, 30, (ctx) => {
            // Bolsa en la espalda (amarilla)
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(14, 2, 10, 10);
            ctx.fillStyle = '#CCAA00';
            ctx.fillRect(14, 2, 10, 2);
            // Ratón
            ctx.fillStyle = '#AAAAAA';
            ctx.fillRect(2, 10, 20, 16);
            ctx.fillStyle = '#BBBBBB';
            ctx.beginPath();
            ctx.ellipse(7, 11, 5, 6, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(17, 11, 5, 6, 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#222222';
            ctx.beginPath();
            ctx.arc(8, 16, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(16, 16, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Gato (naranja con bigotes)
        this._makeTex('cat', 32, 32, (ctx) => {
            ctx.fillStyle = '#FF8C00';
            ctx.fillRect(4, 8, 24, 20); // cuerpo
            ctx.fillStyle = '#FFA040';
            ctx.fillRect(4, 8, 24, 6); // barriga
            // Orejas triangulares
            ctx.fillStyle = '#FF8C00';
            ctx.beginPath();
            ctx.moveTo(6, 8);
            ctx.lineTo(2, 0);
            ctx.lineTo(12, 5);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(26, 8);
            ctx.lineTo(30, 0);
            ctx.lineTo(20, 5);
            ctx.fill();
            // Interior orejas
            ctx.fillStyle = '#FFB080';
            ctx.beginPath();
            ctx.moveTo(7, 7);
            ctx.lineTo(4, 2);
            ctx.lineTo(11, 5);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(25, 7);
            ctx.lineTo(28, 2);
            ctx.lineTo(21, 5);
            ctx.fill();
            // Ojos
            ctx.fillStyle = '#222222';
            ctx.beginPath();
            ctx.arc(11, 13, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(21, 13, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#66FF66';
            ctx.beginPath();
            ctx.arc(11, 13, 1.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(21, 13, 1.5, 0, Math.PI * 2);
            ctx.fill();
            // Bigotes
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(16, 18);
            ctx.lineTo(4, 16);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(16, 18);
            ctx.lineTo(4, 19);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(16, 18);
            ctx.lineTo(28, 16);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(16, 18);
            ctx.lineTo(28, 19);
            ctx.stroke();
        });

        // Pingüino con jetpack y gafas de sol
        this._makeTex('penguin', 32, 40, (ctx) => {
            // Jetpack (gris)
            ctx.fillStyle = '#888888';
            ctx.fillRect(22, 12, 10, 18);
            ctx.fillStyle = '#FF4400';
            ctx.fillRect(24, 28, 3, 8);
            ctx.fillRect(28, 28, 3, 8);
            // Cuerpo negro
            ctx.fillStyle = '#222222';
            ctx.fillRect(6, 8, 20, 24);
            // Barriga blanca
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(8, 10, 14, 18);
            // Cabeza
            ctx.fillStyle = '#222222';
            ctx.beginPath();
            ctx.arc(16, 8, 8, 0, Math.PI * 2);
            ctx.fill();
            // Gafas de sol
            ctx.fillStyle = '#000000';
            ctx.fillRect(8, 5, 7, 4);
            ctx.fillRect(17, 5, 7, 4);
            ctx.strokeStyle = '#888888';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(15, 7);
            ctx.lineTo(17, 7);
            ctx.stroke();
            // Pico naranja
            ctx.fillStyle = '#FF8800';
            ctx.beginPath();
            ctx.moveTo(14, 10);
            ctx.lineTo(18, 10);
            ctx.lineTo(16, 14);
            ctx.fill();
        });
    }

    // ── Texturas de objetos colocables ─────────────────────────────────────────
    _createObjectTextures() {
        // Cama elástica
        this._makeTex('trampoline', 48, 16, (ctx) => {
            ctx.fillStyle = '#4444CC';
            ctx.fillRect(0, 10, 48, 6); // marco
            ctx.fillStyle = '#8888FF';
            ctx.fillRect(4, 6, 40, 6); // tela
            ctx.fillStyle = '#AAAAFF';
            ctx.fillRect(4, 6, 40, 2); // brillo
            // Patas
            ctx.fillStyle = '#666688';
            ctx.fillRect(2, 14, 4, 2);
            ctx.fillRect(42, 14, 4, 2);
        });

        // Cama elástica comprimida (rebote)
        this._makeTex('trampoline_bounce', 48, 16, (ctx) => {
            ctx.fillStyle = '#4444CC';
            ctx.fillRect(0, 12, 48, 4);
            ctx.fillStyle = '#8888FF';
            ctx.fillRect(4, 10, 40, 4);
            ctx.fillStyle = '#AAAAFF';
            ctx.fillRect(4, 10, 40, 1);
            ctx.fillStyle = '#666688';
            ctx.fillRect(2, 14, 4, 2);
            ctx.fillRect(42, 14, 4, 2);
        });

        // Dispensador de kits
        this._makeTex('dispenser', 24, 32, (ctx) => {
            ctx.fillStyle = '#9B59B6';
            ctx.fillRect(2, 4, 20, 26); // caja
            ctx.fillStyle = '#7D3C98';
            ctx.fillRect(2, 4, 20, 4); // tapa
            ctx.fillStyle = '#D2B4DE';
            ctx.fillRect(5, 12, 14, 12); // panel cristal
            // Icono de arnés dentro del panel
            ctx.fillStyle = '#9B59B6';
            ctx.fillRect(10, 14, 4, 2); // arnés simplificado
            ctx.fillRect(7, 16, 10, 6);
        });

        // Afilador de uñas
        this._makeTex('nail_sharpener', 24, 24, (ctx) => {
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(2, 4, 20, 18);
            ctx.fillStyle = '#A8A8A8';
            ctx.fillRect(2, 4, 20, 4);
            // Rayas brillantes
            ctx.strokeStyle = '#EEEEEE';
            ctx.lineWidth = 1;
            for (let x = 6; x < 22; x += 4) {
                ctx.beginPath();
                ctx.moveTo(x, 10);
                ctx.lineTo(x, 20);
                ctx.stroke();
            }
        });

        // Pelota
        this._makeTex('ball', 20, 20, (ctx) => {
            ctx.fillStyle = '#E74C3C';
            ctx.beginPath();
            ctx.arc(10, 10, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#C0392B';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(10, 10, 9, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#FF8888';
            ctx.beginPath();
            ctx.arc(6, 6, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Micrófono
        this._makeTex('microphone', 16, 32, (ctx) => {
            ctx.fillStyle = '#888888';
            ctx.fillRect(7, 22, 2, 10); // pie
            ctx.fillRect(4, 28, 8, 2); // base
            ctx.fillStyle = '#333333';
            ctx.fillRect(5, 8, 6, 14); // cuerpo micro
            ctx.fillStyle = '#555555';
            ctx.beginPath();
            ctx.arc(8, 8, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Taburete
        this._makeTex('stool', 20, 16, (ctx) => {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(1, 2, 18, 4); // asiento
            ctx.fillStyle = '#6B3410';
            ctx.fillRect(4, 6, 3, 10); // pata izq
            ctx.fillRect(13, 6, 3, 10); // pata dcha
        });

        // Micrófono clausurado
        this._makeTex('microphone_used', 16, 32, (ctx) => {
            ctx.fillStyle = '#555555';
            ctx.fillRect(7, 22, 2, 10);
            ctx.fillRect(4, 28, 8, 2);
            ctx.fillStyle = '#222222';
            ctx.fillRect(5, 8, 6, 14);
            ctx.fillStyle = '#444444';
            ctx.beginPath();
            ctx.arc(8, 8, 3, 0, Math.PI * 2);
            ctx.fill();
            // Cruz roja de clausurado
            ctx.strokeStyle = '#FF0000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(3, 4);
            ctx.lineTo(13, 28);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(13, 4);
            ctx.lineTo(3, 28);
            ctx.stroke();
        });

        // Bolsa de patatas
        this._makeTex('chips_bag', 20, 24, (ctx) => {
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(2, 4, 16, 18);
            ctx.fillStyle = '#FFAA00';
            ctx.fillRect(2, 4, 16, 4); // parte superior
            // Texto decorativo
            ctx.fillStyle = '#CC8800';
            ctx.fillRect(4, 12, 12, 2);
            ctx.fillRect(4, 16, 12, 2);
            // Nudo arriba
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(7, 2, 6, 4);
        });
    }

    // ── Texturas de interfaz ──────────────────────────────────────────────────
    _createUITextures() {
        // Panel inferior del HUD
        this._makeTex('ui_panel_bottom', CONFIG.WIDTH, CONFIG.HUD_HEIGHT, (ctx) => {
            ctx.fillStyle = 'rgba(20, 20, 40, 0.85)';
            ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HUD_HEIGHT);
            ctx.strokeStyle = '#5566AA';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, CONFIG.WIDTH, CONFIG.HUD_HEIGHT);
        });

        // Panel superior del HUD
        this._makeTex('ui_panel_top', CONFIG.WIDTH, CONFIG.HUD_TOP_HEIGHT, (ctx) => {
            ctx.fillStyle = 'rgba(20, 20, 40, 0.80)';
            ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HUD_TOP_HEIGHT);
            ctx.strokeStyle = '#5566AA';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, CONFIG.WIDTH, CONFIG.HUD_TOP_HEIGHT);
        });

        // Botón normal
        this._makeTex('btn_normal', 200, 52, (ctx) => {
            ctx.fillStyle = '#2C3E7A';
            ctx.roundRect(2, 2, 196, 48, 10);
            ctx.fill();
            ctx.strokeStyle = '#5577CC';
            ctx.lineWidth = 2;
            ctx.roundRect(2, 2, 196, 48, 10);
            ctx.stroke();
        });

        // Botón hover
        this._makeTex('btn_hover', 200, 52, (ctx) => {
            ctx.fillStyle = '#3D52A0';
            ctx.roundRect(2, 2, 196, 48, 10);
            ctx.fill();
            ctx.strokeStyle = '#8899EE';
            ctx.lineWidth = 2;
            ctx.roundRect(2, 2, 196, 48, 10);
            ctx.stroke();
        });

        // Slot de objeto en paleta
        this._makeTex('ui_slot', 60, 60, (ctx) => {
            ctx.fillStyle = 'rgba(40, 40, 70, 0.9)';
            ctx.roundRect(2, 2, 56, 56, 6);
            ctx.fill();
            ctx.strokeStyle = '#4455AA';
            ctx.lineWidth = 2;
            ctx.roundRect(2, 2, 56, 56, 6);
            ctx.stroke();
        });

        // Slot seleccionado
        this._makeTex('ui_slot_selected', 60, 60, (ctx) => {
            ctx.fillStyle = 'rgba(60, 80, 120, 0.9)';
            ctx.roundRect(2, 2, 56, 56, 6);
            ctx.fill();
            ctx.strokeStyle = '#FFDD00';
            ctx.lineWidth = 3;
            ctx.roundRect(2, 2, 56, 56, 6);
            ctx.stroke();
        });

        // Fondo del menú (degradado)
        this._makeTex('menu_bg', CONFIG.WIDTH, CONFIG.HEIGHT, (ctx) => {
            const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.HEIGHT);
            grad.addColorStop(0, '#1a1a3e');
            grad.addColorStop(1, '#2a1a1a');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
            // Pequeñas estrellas decorativas
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            for (let i = 0; i < 80; i++) {
                const sx = (i * 173 + 37) % CONFIG.WIDTH;
                const sy = (i * 97 + 19) % (CONFIG.HEIGHT * 0.6);
                const sr = (i % 3) * 0.5 + 0.5;
                ctx.beginPath();
                ctx.arc(sx, sy, sr, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }

    // ── Texturas VFX ──────────────────────────────────────────────────────────
    _createVFXTextures() {
        // Polvo
        this._makeTex('vfx_dust', 24, 24, (ctx) => {
            ctx.fillStyle = 'rgba(180,140,90,0.7)';
            ctx.beginPath();
            ctx.arc(12, 12, 10, 0, Math.PI * 2);
            ctx.fill();
        });

        // Corazón (rescate)
        this._makeTex('vfx_heart', 16, 16, (ctx) => {
            ctx.fillStyle = '#FF4444';
            ctx.beginPath();
            ctx.moveTo(8, 14);
            ctx.bezierCurveTo(0, 8, 0, 2, 8, 6);
            ctx.bezierCurveTo(16, 2, 16, 8, 8, 14);
            ctx.fill();
        });

        // Ghost de colocación válida
        this._makeTex('ghost_valid', 48, 48, (ctx) => {
            ctx.strokeStyle = 'rgba(0, 255, 0, 0.8)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(1, 1, 46, 46);
            ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
            ctx.fillRect(1, 1, 46, 46);
        });

        // Ghost de colocación inválida
        this._makeTex('ghost_invalid', 48, 48, (ctx) => {
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(1, 1, 46, 46);
            ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
            ctx.fillRect(1, 1, 46, 46);
        });
    }

    // ── Utilidades ─────────────────────────────────────────────────────────────
    _canvas(w, h) {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        return { canvas, ctx: canvas.getContext('2d') };
    }

    _makeTex(key, w, h, drawFn) {
        const { canvas, ctx } = this._canvas(w, h);
        drawFn(ctx);
        this.textures.addCanvas(key, canvas);
    }
}