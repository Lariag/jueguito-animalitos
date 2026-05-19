// =============================================================================
// ProceduralScene — Formulario para configurar y lanzar un nivel procedural.
// =============================================================================

class ProceduralScene extends Phaser.Scene {
    constructor() { super({ key: 'ProceduralScene' }); }

    create() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;

        this._createTooltip();

        // Fondo
        this.add.image(W / 2, H / 2, 'menu_bg').setDisplaySize(W, H);

        // Título
        this.add.text(W / 2, 56, 'Modo Procedural', {
                fontFamily: '"Press Start 2P"',
                fontSize: '28px',
                color: '#FFD700',
                stroke: '#000000',
                strokeThickness: 4
            })
            .setOrigin(0.5);

        // --- Campos del formulario ---
        this._params = {
            numRatones: 8,
            numGatos: 2,
            numPatatas: 4,
            porcentajeSuelo: 55,
            numAgujeros: 3,
            numPlataformas: 3,
            intervaloSalida: 1200
        };

        const labelStyle = { fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#FFFFFF' };
        const valueStyle = { fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#FFFF00' };

        const fields = [
            { key: 'numRatones', label: 'Ratones', min: 2, max: 15, step: 1 },
            { key: 'numGatos', label: 'Gatos', min: 0, max: 5, step: 1 },
            { key: 'numPatatas', label: 'Patatas', min: 1, max: 10, step: 1 },
            { key: 'porcentajeSuelo', label: '% Suelo', min: 30, max: 80, step: 5 },
            { key: 'numAgujeros', label: 'Agujeros', min: 0, max: 8, step: 1 },
            { key: 'numPlataformas', label: 'Plataformas', min: 0, max: 6, step: 1 },
            { key: 'intervaloSalida', label: 'Intervalo (ms)', min: 600, max: 3000, step: 200 }
    ];

        // Inventario de objetos
        this._inventory = {
            camaElastica: 3,
            dispensadorKits: 2,
            afiladorUnas: 1,
            pelota: 2,
            microfono: 1
        };

        const startY = 130;
        const rowH = 52;
        const colX = 200;
        const btnW = 36;

        this._valueTxts = {};

        fields.forEach((f, i) => {
            const y = startY + i * rowH;

            // Etiqueta
            this.add.text(colX - 20, y, f.label + ':', labelStyle).setOrigin(1, 0.5);

            // Botón −
            this._makeArrow(colX + 20, y, '−', () => {
                this._params[f.key] = Math.max(f.min, this._params[f.key] - f.step);
                this._valueTxts[f.key].setText(this._params[f.key].toString());
            });

            // Valor
            const vt = this.add.text(colX + 90, y, this._params[f.key].toString(), valueStyle).setOrigin(0.5);
            this._valueTxts[f.key] = vt;

            // Botón +
            this._makeArrow(colX + 160, y, '+', () => {
                this._params[f.key] = Math.min(f.max, this._params[f.key] + f.step);
                this._valueTxts[f.key].setText(this._params[f.key].toString());
            });
        });

        // Objetos disponibles (segunda columna)
        const col2X = 700;
        const invFields = [
            { key: 'camaElastica', label: 'Camas Elásticas' },
            { key: 'dispensadorKits', label: 'Dispensadores Kit' },
            { key: 'afiladorUnas', label: 'Afiladores' },
            { key: 'pelota', label: 'Pelotas' },
            { key: 'microfono', label: 'Micrófonos' }
        ];

        this._invTxts = {};
        invFields.forEach((f, i) => {
            const y = startY + i * rowH;
            this.add.text(col2X - 20, y, f.label + ':', labelStyle).setOrigin(1, 0.5);

            this._makeArrow(col2X + 20, y, '−', () => {
                this._inventory[f.key] = Math.max(0, this._inventory[f.key] - 1);
                this._invTxts[f.key].setText(this._inventory[f.key].toString());
            });
            const vt = this.add.text(col2X + 90, y, this._inventory[f.key].toString(), valueStyle).setOrigin(0.5);
            this._invTxts[f.key] = vt;
            this._makeArrow(col2X + 160, y, '+', () => {
                this._inventory[f.key] = Math.min(9, this._inventory[f.key] + 1);
                this._invTxts[f.key].setText(this._inventory[f.key].toString());
            });
        });

        // Botón generar
        const btnY = H - 100;
        const btnGen = this.add.image(W / 2 - 130, btnY, 'btn_normal').setDisplaySize(240, 56).setInteractive({ useHandCursor: true });
        const genTxt = this.add.text(W / 2 - 130, btnY, '¡Generar y Jugar!', { fontFamily: '"Press Start 2P"', fontSize: '13px', color: '#FFFFFF' }).setOrigin(0.5);
        btnGen.on('pointerover', () => btnGen.setTexture('btn_hover'));
        btnGen.on('pointerout', () => btnGen.setTexture('btn_normal'));
        btnGen.on('pointerdown', () => this._startGame());
        this._attachTooltip(btnGen, 'Generar un nivel aleatorio con estos parametros y empezar a jugar.');
        this._attachTooltip(genTxt, 'Generar un nivel aleatorio con estos parametros y empezar a jugar.');

        // Botón volver
        const btnBack = this.add.image(W / 2 + 130, btnY, 'btn_normal').setDisplaySize(180, 56).setInteractive({ useHandCursor: true });
        const backTxt = this.add.text(W / 2 + 130, btnY, '← Volver', { fontFamily: '"Press Start 2P"', fontSize: '13px', color: '#FFFFFF' }).setOrigin(0.5);
        btnBack.on('pointerover', () => btnBack.setTexture('btn_hover'));
        btnBack.on('pointerout', () => btnBack.setTexture('btn_normal'));
        btnBack.on('pointerdown', () => this.scene.start('MenuScene'));
        this._attachTooltip(btnBack, 'Volver al menu principal sin iniciar una partida.');
        this._attachTooltip(backTxt, 'Volver al menu principal sin iniciar una partida.');
    }

    _makeArrow(x, y, label, onClick) {
        const btn = this.add.text(x, y, label, {
                fontFamily: '"Press Start 2P"',
                fontSize: '22px',
                color: '#FFFFFF',
                backgroundColor: '#333355',
                padding: { x: 8, y: 4 }
            })
            .setOrigin(0.5).setInteractive({ useHandCursor: true });
        btn.on('pointerover', () => btn.setStyle({ color: '#FFD700' }));
        btn.on('pointerout', () => btn.setStyle({ color: '#FFFFFF' }));
        btn.on('pointerdown', onClick);
        this._attachTooltip(btn, 'Ajustar el valor del parametro seleccionado.');
    }

    _createTooltip() {
        this._tooltipBg = this.add.rectangle(0, 0, 380, 46, 0x000000, 0.82)
            .setStrokeStyle(2, 0xFFE08A)
            .setDepth(1000)
            .setVisible(false);
        this._tooltipText = this.add.text(0, 0, '', {
            fontFamily: 'monospace',
            fontSize: 13,
            color: '#FFF6CC',
            align: 'center',
            wordWrap: { width: 340 }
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
        this._tooltipBg.setPosition(pointer.x, pointer.y - 28).setVisible(true);
        this._tooltipText.setPosition(pointer.x, pointer.y - 28).setVisible(true);
    }

    _hideTooltip() {
        this._tooltipBg.setVisible(false);
        this._tooltipText.setVisible(false);
    }

    _startGame() {
        const p = this._params;
        const level = {
            id: 'procedural',
            nombre: 'Nivel Procedural',
            descripcion: 'Generado aleatoriamente.',
            tipo: 'procedural',
            png: null,
            generatorParams: {
                numRatones: p.numRatones,
                numGatos: p.numGatos,
                numPatatas: p.numPatatas,
                porcentajeSuelo: p.porcentajeSuelo,
                numAgujeros: p.numAgujeros,
                numPlataformas: p.numPlataformas
            },
            ratones: p.numRatones,
            intervaloSalida: p.intervaloSalida,
            condicion: {
                ratonesSalvados: Math.max(1, Math.floor(p.numRatones * 0.6)),
                conPatata: Math.min(p.numPatatas, Math.max(0, Math.floor(p.numRatones * 0.3)))
            },
            umbralCaidaSegura: CONFIG.FALL_SAFE_TILES,
            objetosDisponibles: {...this._inventory }
        };

        this.scene.start('GameScene', { level });
    }
}