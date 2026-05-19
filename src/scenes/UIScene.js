// =============================================================================
// UIScene — HUD superpuesto sobre GameScene.
// Panel superior: ratones rescatados, patatas, tiempo.
// Panel inferior: paleta de objetos, pausar, velocidad.
// =============================================================================

class UIScene extends Phaser.Scene {
    constructor() { super({ key: 'UIScene' }); }

    init(data) {
        this.levelConfig = data.levelConfig;
        this._inventory = {...(data.inventory || {}) };
        this._showEndScreen = data.endScreen || false;
        this._victory = data.victory || false;
        this._noChips = data.noChips || false;
        this._stats = data.stats || {};
    }

    create() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;

        if (this._showEndScreen) {
            this._createEndScreen();
            return;
        }

        this._createTopPanel();
        this._createBottomPanel();
        this._createTooltip();
        this._bindEvents();
    }

    update(time, delta) {
        if (this._showEndScreen) return;
        this._updateTopPanel(delta);
    }

    // ── Panel superior ────────────────────────────────────────────────────────

    _createTopPanel() {
        const W = CONFIG.WIDTH;
        const TPH = CONFIG.HUD_TOP_HEIGHT;

        this.add.image(W / 2, TPH / 2, 'ui_panel_top').setDisplaySize(W, TPH).setDepth(CONFIG.DEPTH.UI);

        const style = { fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#FFFFFF' };
        const cond = this.levelConfig.condicion;

        this._txtRescued = this.add.text(40, TPH / 2, this._getRescuedText(0, this.levelConfig.ratones), style)
            .setOrigin(0, 0.5).setDepth(CONFIG.DEPTH.UI + 1);

        this._txtChips = this.add.text(W / 2, TPH / 2, this._getChipsText(0, cond.conPatata), style)
            .setOrigin(0.5, 0.5).setDepth(CONFIG.DEPTH.UI + 1);

        this._elapsedMs = 0;
        this._txtTime = this.add.text(W - 40, TPH / 2, '00:00', style)
            .setOrigin(1, 0.5).setDepth(CONFIG.DEPTH.UI + 1);

        // Indicadores de pausa y velocidad
        this._txtPause = this.add.text(W - 120, TPH / 2, '', {...style, fontSize: '14px', color: '#FFFF00' })
            .setOrigin(1, 0.5).setDepth(CONFIG.DEPTH.UI + 1);
    }

    _getRescuedText(n, req) { return `Ratones: ${n}/${req}`; }
    _getChipsText(n, req) { return `Patatas: ${n}/${req}`; }

    _updateTopPanel(delta) {
        this._elapsedMs += delta;
        const secs = Math.floor(this._elapsedMs / 1000);
        const mm = String(Math.floor(secs / 60)).padStart(2, '0');
        const ss = String(secs % 60).padStart(2, '0');
        this._txtTime.setText(`${mm}:${ss}`);
    }

    // ── Panel inferior ────────────────────────────────────────────────────────

    _createBottomPanel() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;
        const HH = CONFIG.HUD_HEIGHT;
        const panelY = H - HH / 2;

        this.add.image(W / 2, panelY, 'ui_panel_bottom').setDisplaySize(W, HH).setDepth(CONFIG.DEPTH.UI);

        // Teclas de control (derecha)
        const ctrlStyle = { fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#AAAAAA' };
        this.add.text(W - 20, H - HH + 10, '[P] Pausa  [F] x2  [ESC] Cancelar', ctrlStyle)
            .setOrigin(1, 0).setDepth(CONFIG.DEPTH.UI + 1);

        // Palette de objetos
        const slotSize = 60;
        const gap = 8;
        const types = [
            { key: 'camaElastica', label: '1', icon: 'trampoline' },
            { key: 'dispensadorKits', label: '2', icon: 'dispenser' },
            { key: 'afiladorUnas', label: '3', icon: 'nail_sharpener' },
            { key: 'pelota', label: '4', icon: 'ball' },
            { key: 'microfono', label: '5', icon: 'microphone' }
        ];

        const totalW = types.length * (slotSize + gap) - gap;
        const startX = (W - totalW) / 2;
        const slotY = H - HH / 2;

        this._slots = {};

        types.forEach((t, i) => {
            const sx = startX + i * (slotSize + gap) + slotSize / 2;
            const count = this._inventory[t.key] || 0;
            const slot = this._makeSlot(sx, slotY, t, count, i + 1, slotSize);
            this._slots[t.key] = slot;
        });
    }

    _makeSlot(x, y, typeInfo, count, keyNum, size) {
        const g = this.add.container(x, y).setDepth(CONFIG.DEPTH.UI + 1);

        const bg = this.add.image(0, 0, 'ui_slot').setDisplaySize(size, size);
        g.add(bg);

        const icon = this.add.image(0, -4, typeInfo.icon).setDisplaySize(size - 16, size - 16);
        g.add(icon);

        const labelStyle = {
            fontFamily: '"Press Start 2P"',
            fontSize: '13px',
            color: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 3
        };

        const numTxt = this.add.text(-size / 2 + 4, -size / 2 + 4, keyNum.toString(), labelStyle);
        g.add(numTxt);

        const countTxt = this.add.text(size / 2 - 4, size / 2 - 4, count.toString(), {...labelStyle, color: count > 0 ? '#FFFFFF' : '#666666' }).setOrigin(1, 1);
        g.add(countTxt);

        // Cooldown overlay
        const cdOverlay = this.add.rectangle(0, 0, size - 4, size - 4, 0x000000, 0.65).setVisible(false);
        g.add(cdOverlay);

        const cdTxt = this.add.text(0, 0, '', { fontFamily: '"Press Start 2P"', fontSize: '15px', color: '#FF4444' })
            .setOrigin(0.5).setVisible(false);
        g.add(cdTxt);

        // Clic
        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerdown', () => {
            if ((this._inventory[typeInfo.key] || 0) <= 0) return;
            this.scene.get('GameScene').events.emit('ui:selectObject', typeInfo.key);
        });
        bg.on('pointerover', () => bg.setTexture('ui_slot_selected'));
        bg.on('pointerout', () => bg.setTexture('ui_slot'));

        this._attachTooltip(bg, this._getSlotTooltip(typeInfo.key));

        return { g, bg, icon, countTxt, cdOverlay, cdTxt, key: typeInfo.key, count };
    }

    _createTooltip() {
        this._tooltip = this.add.container(0, 0)
            .setDepth(CONFIG.DEPTH.UI + 20)
            .setVisible(false);

        const bg = this.add.rectangle(0, 0, 260, 54, 0x000000, 0.85)
            .setStrokeStyle(2, 0xFFE08A);
        const txt = this.add.text(0, 0, '', {
            fontFamily: 'monospace',
            fontSize: '13px',
            color: '#FFF6CC',
            align: 'center',
            wordWrap: { width: 230 }
        }).setOrigin(0.5);

        this._tooltipBg = bg;
        this._tooltipText = txt;
        this._tooltip.add([bg, txt]);
    }

    _attachTooltip(target, text) {
        if (!target || !text) return;

        target.on('pointerover', (pointer) => {
            this._tooltipText.setText(text);
            const bounds = this._tooltipText.getBounds();
            this._tooltipBg.setSize(Math.max(180, bounds.width + 24), bounds.height + 18);
            this._tooltip.setPosition(
                Phaser.Math.Clamp(pointer.x, this._tooltipBg.width / 2 + 8, CONFIG.WIDTH - this._tooltipBg.width / 2 - 8),
                CONFIG.HEIGHT - CONFIG.HUD_HEIGHT - 34
            );
            this._tooltip.setVisible(true);
        });
        target.on('pointermove', (pointer) => {
            if (!this._tooltip.visible) return;
            this._tooltip.setX(
                Phaser.Math.Clamp(pointer.x, this._tooltipBg.width / 2 + 8, CONFIG.WIDTH - this._tooltipBg.width / 2 - 8)
            );
        });
        target.on('pointerout', () => this._tooltip.setVisible(false));
    }

    _getSlotTooltip(type) {
        const descriptions = {
            camaElastica: 'Cama elastica: rebota a ratones y objetos al aterrizar.',
            dispensadorKits: 'Dispensador: el primer raton que lo toca recibe un kit de escalada.',
            afiladorUnas: 'Afilador: activa excavacion vertical en un raton.',
            pelota: 'Pelota: redirige ratones y puede ser lanzada por gatos.',
            microfono: 'Microfono: un raton cuenta un chiste y distrae a los pinguinos.'
        };

        return descriptions[type] || '';
    }

    _updateSlotCount(type, count) {
        const slot = this._slots[type];
        if (!slot) return;
        this._inventory[type] = count;
        slot.count = count;
        slot.countTxt.setText(count.toString());
        slot.countTxt.setColor(count > 0 ? '#FFFFFF' : '#666666');
    }

    _showCooldown(type, remainingMs) {
        const slot = this._slots[type];
        if (!slot) return;
        slot.cdOverlay.setVisible(true);
        slot.cdTxt.setVisible(true);
        const secs = Math.ceil(remainingMs / 1000);
        slot.cdTxt.setText(secs.toString());
    }

    _hideCooldown(type) {
        const slot = this._slots[type];
        if (!slot) return;
        slot.cdOverlay.setVisible(false);
        slot.cdTxt.setVisible(false);
    }

    // ── Pantalla de fin ───────────────────────────────────────────────────────

    _createEndScreen() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;
        const v = this._victory;

        // Fondo semiopaco
        this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.7).setDepth(CONFIG.DEPTH.UI);

        const titleStyle = {
            fontFamily: '"Press Start 2P"',
            fontSize: '36px',
            color: v ? '#FFFF00' : '#FF4444',
            stroke: '#000000',
            strokeThickness: 6
        };
        this.add.text(W / 2, H / 2 - 120, v ? '¡Victoria!' : '¡Derrota!', titleStyle)
            .setOrigin(0.5).setDepth(CONFIG.DEPTH.UI + 1);

        // Subtítulo
        const sub = v ? '¡Todos los ratones están a salvo!' :
            this._noChips ? 'Faltan ratones con patatas.' : 'No se salvaron suficientes ratones.';

        this.add.text(W / 2, H / 2 - 60, sub, { fontFamily: '"Press Start 2P"', fontSize: '13px', color: '#FFFFFF' })
            .setOrigin(0.5).setDepth(CONFIG.DEPTH.UI + 1);

        // Estadísticas
        const s = this._stats;
        this.add.text(W / 2, H / 2, [
      `Ratones salvados: ${s.rescued || 0} / ${s.total || 0}`,
      `Con patatas:      ${s.rescuedChips || 0}`
    ].join('\n'), { fontFamily: '"Press Start 2P"', fontSize: '15px', color: '#DDDDDD', lineSpacing: 10 })
            .setOrigin(0.5).setDepth(CONFIG.DEPTH.UI + 1);

        // Botones
        const btnY1 = H / 2 + 90;
        const btnY2 = H / 2 + 150;

        this._makeEndButton(W / 2 - 130, btnY1, '↺ Reintentar', () => {
            this.scene.get('GameScene').events.emit('ui:restart');
        });

        this._makeEndButton(W / 2 + 130, btnY1, '☰ Selección', () => {
            this.scene.stop();
            this.scene.stop('GameScene');
            this.scene.start('LevelSelectScene');
        });

        this._makeEndButton(W / 2, btnY2, '⌂ Menú', () => {
            this.scene.get('GameScene').events.emit('ui:menu');
        });
    }

    _makeEndButton(x, y, label, onClick) {
        const btn = this.add.image(x, y, 'btn_normal').setDisplaySize(200, 52)
            .setInteractive({ useHandCursor: true }).setDepth(CONFIG.DEPTH.UI + 1);
        const txt = this.add.text(x, y, label, { fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#FFFFFF' })
            .setOrigin(0.5).setDepth(CONFIG.DEPTH.UI + 2);

        btn.on('pointerover', () => btn.setTexture('btn_hover'));
        btn.on('pointerout', () => btn.setTexture('btn_normal'));
        btn.on('pointerdown', onClick);

        this._attachTooltip(btn, `Accion: ${label.replace(/^[^A-Za-zÁÉÍÓÚáéíóúÑñ]+\s*/, '')}`);
    }

    // ── Bind de eventos de GameScene ──────────────────────────────────────────

    _bindEvents() {
        const gs = this.scene.get('GameScene');
        if (!gs) return;

        gs.events.on('game:statsUpdate', ({ rescued, rescuedChips, total }) => {
            this._txtRescued.setText(this._getRescuedText(rescued, total));
            this._txtChips.setText(this._getChipsText(rescuedChips, this.levelConfig.condicion.conPatata));
        });

        gs.events.on('game:inventoryUpdate', (inv) => {
            for (const type in this._slots) {
                this._updateSlotCount(type, inv[type] || 0);
            }
        });

        gs.events.on('game:cooldownStart', ({ type, duration }) => {
            this._showCooldown(type, duration);
            this._cooldownInterval = this.time.addEvent({
                delay: 1000,
                repeat: Math.ceil(duration / 1000),
                callback: () => {
                    const remaining = gs.getCooldownRemaining(type);
                    if (remaining <= 0) {
                        this._hideCooldown(type);
                    } else {
                        this._showCooldown(type, remaining);
                    }
                }
            });
        });

        gs.events.on('game:cooldownEnd', ({ type }) => this._hideCooldown(type));
        gs.events.on('game:pauseToggled', (paused) => {
            this._txtPause.setText(paused ? 'PAUSA' : '');
        });
        gs.events.on('game:speedToggled', (mult) => {
            // Parpadeo en el timer
            this._txtTime.setColor(mult === 2 ? '#FFFF00' : '#FFFFFF');
        });
        gs.events.on('game:objectSelected', (type) => {
            // Resaltar slot seleccionado
            for (const k in this._slots) {
                this._slots[k].bg.setTexture(k === type ? 'ui_slot_selected' : 'ui_slot');
            }
        });
    }
}