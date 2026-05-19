// =============================================================================
// GameScene — Escena principal de juego.
// Gestiona el tilemap, entidades, objetos colocables, pingüinos y condiciones.
// =============================================================================

class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }

    // ── Arranque ──────────────────────────────────────────────────────────────

    init(data) {
        this.levelConfig = data.level || LEVELS[0];
    }

    create() {
        this._initState();
        this._buildBackground();

        // Cargar datos del nivel (PNG o procedural) y construir el mapa
        this._loadLevelData().then(data => {
            this._buildLevel(data);
            this._spawnEntitiesFromData(data);
            this._setupPhysics();
            this._setupInput();
            this._setupPenguinTimer();
            this._setupEvents();
            this._startMouseSpawner();
            this._ready = true;

            // Lanzar UIScene en paralelo
            this.scene.launch('UIScene', { levelConfig: this.levelConfig, inventory: this._inventory });

            // Música
            if (this.sound.get('music_game')) {
                this.sound.play('music_game', { loop: true, volume: 0.35 });
            }
        }).catch(err => {
            console.error('GameScene: error al construir el nivel —', err);
        });
    }

    update(time, delta) {
        if (!this._ready) return;

        // Actualizar entidades
        this.mice.getChildren().forEach(m => m.update(time, delta));
        this.cats.getChildren().forEach(c => c.update(time, delta));
        this.penguins.getChildren().forEach(p => p.update(time, delta));

        // Actualizar objetos dinámicos (Ball)
        this.placeableObjects.getChildren().forEach(obj => {
            if (obj.update) obj.update(time, delta);
        });

        // Ghost de colocación
        this._updatePlacementGhost();

        // Cooldowns
        this._updateCooldowns(delta);
    }

    // ── Inicialización del estado ─────────────────────────────────────────────

    _initState() {
        this._ready = false;
        this.terrainLayer = null;
        this.tilemap = null;
        this.startZones = [];
        this.burrowZones = [];

        // Inventario (copiar para no mutar el original)
        const od = this.levelConfig.objetosDisponibles;
        this._inventory = {
            camaElastica: od.camaElastica || 0,
            dispensadorKits: od.dispensadorKits || 0,
            afiladorUnas: od.afiladorUnas || 0,
            pelota: od.pelota || 0,
            microfono: od.microfono || 0
        };

        // Cooldowns activos { type → remainingMs }
        this._cooldowns = {};

        // Estado de colocación
        this._selectedObject = null;
        this._placementGhost = null;

        // Contadores de rescate
        this._rescued = 0;
        this._rescuedChips = 0;
        this._miceSpawned = 0;
        this._totalMice = this.levelConfig.ratones;
        this._gameOver = false;

        // Cola de ratones por spawnear
        this._spawnQueue = this._totalMice;
        this._spawnTimer = null;
    }

    // ── Carga de datos del nivel ──────────────────────────────────────────────

    async _loadLevelData() {
        const lc = this.levelConfig;
        if (lc.tipo === 'png') {
            try {
                return await LevelParser.parse(lc.png);
            } catch (e) {
                console.warn('GameScene: PNG no disponible, usando generador.', e.message);
            }
        }
        return LevelGenerator.generate(lc.generatorParams || {});
    }

    // ── Construcción del mapa ─────────────────────────────────────────────────

    _buildBackground() {
        const W = CONFIG.WIDTH;
        const H = CONFIG.HEIGHT;

        // Fondo de cielo
        this.add.rectangle(W / 2, H / 2, W, H, 0x1a1a3e).setDepth(CONFIG.DEPTH.BG);

        // Gradiente de fondo (simulado con rectángulos)
        for (let i = 0; i < 8; i++) {
            const alpha = 0.04 + i * 0.01;
            const color = Phaser.Display.Color.GetColor(30 + i * 10, 30 + i * 5, 60 + i * 8);
            this.add.rectangle(W / 2, (i / 8) * H, W, H / 8, color, alpha)
                .setDepth(CONFIG.DEPTH.BG + 1).setOrigin(0.5, 0);
        }
    }

    _buildLevel(data) {
        const { tiles, width, height } = data;

        // Crear tilemap programáticamente
        this.tilemap = this.make.tilemap({
            data: tiles,
            tileWidth: CONFIG.TILE_SIZE,
            tileHeight: CONFIG.TILE_SIZE
        });

        const tileset = this.tilemap.addTilesetImage('tiles', 'tiles',
            CONFIG.TILE_SIZE, CONFIG.TILE_SIZE, 0, 0);

        this.terrainLayer = this.tilemap.createLayer(0, tileset, 0, 0);
        this.terrainLayer.setDepth(CONFIG.DEPTH.TERRAIN);

        // Colisión en todos los tiles no vacíos (-1 = vacío en Phaser tilemap con data)
        this.terrainLayer.setCollisionByExclusion([
            CONFIG.TILE.EMPTY,
            ...CONFIG.NON_COLLIDING_TILES
        ]);

        // Grupos de entidades y objetos
        this.mice = this.add.group({ runChildUpdate: false });
        this.cats = this.add.group({ runChildUpdate: false });
        this.penguins = this.add.group({ runChildUpdate: false });
        this.placeableObjects = this.physics.add.group({ runChildUpdate: false });
    }

    // ── Spawn de entidades desde datos del nivel ──────────────────────────────

    _spawnEntitiesFromData(data) {
        const { objects } = data;
        const TS = CONFIG.TILE_SIZE;

        objects.forEach(obj => {
            const px = obj.tileX * TS + TS / 2;
            const py = obj.tileY * TS;

            switch (obj.type) {
            case 'start_zone':
                this.startZones.push({ x: px, y: py });
                break;

            case 'burrow':
                this.burrowZones.push({ x: px, y: py, w: TS * 3, h: TS * 4 });
                this._createBurrowTrigger(px, py);
                break;

            case 'cat_spawn':
                this._spawnCat(px, py);
                break;

            case 'chips':
                this._spawnChips(px, py);
                break;
            }
        });

        // Si no se encontraron zonas, usar valores por defecto
        if (this.startZones.length === 0) {
            this.startZones.push({ x: 5 * TS, y: (CONFIG.MAP_HEIGHT - 5) * TS });
        }
        if (this.burrowZones.length === 0) {
            const bx = (CONFIG.MAP_WIDTH - 5) * TS;
            const by = (CONFIG.MAP_HEIGHT - 5) * TS;
            this.burrowZones.push({ x: bx, y: by, w: TS * 3, h: TS * 4 });
            this._createBurrowTrigger(bx, by);
        }
    }

    _createBurrowTrigger(x, y) {
        // Zona invisible de trigger para rescate
        const zone = this.add.zone(x, y, CONFIG.TILE_SIZE * 3, CONFIG.TILE_SIZE * 4);
        this.physics.world.enable(zone);
        zone.body.setAllowGravity(false);
        zone.body.setImmovable(true);
        zone.setDepth(CONFIG.DEPTH.OBJECTS);
        zone.isBurrow = true;

        if (!this._burrowZoneObjects) this._burrowZoneObjects = [];
        this._burrowZoneObjects.push(zone);
    }

    _spawnCat(x, y) {
        const cat = new Cat(this, x, y - CONFIG.TILE_SIZE);
        this.cats.add(cat);
    }

    _spawnChips(x, y) {
        const chips = new ChipsObject(this, x, y);
        this.placeableObjects.add(chips, true);
    }

    // ── Arranque del spawn de ratones ─────────────────────────────────────────

    _startMouseSpawner() {
        if (this._spawnQueue <= 0) return;

        const spawn = () => {
            if (this._spawnQueue <= 0 || this._gameOver) return;

            const zone = this.startZones[0];
            const offset = Phaser.Math.Between(-8, 8);
            const mouse = new Mouse(this, zone.x + offset, zone.y - CONFIG.TILE_SIZE, 1);
            mouse.gameScene = this;
            mouse.setFallSafeTiles(this.levelConfig.umbralCaidaSegura || CONFIG.FALL_SAFE_TILES);
            this.mice.add(mouse);

            this._miceSpawned++;
            this._spawnQueue--;

            if (this._spawnQueue > 0) {
                this._spawnTimer = this.time.delayedCall(
                    this.levelConfig.intervaloSalida || CONFIG.MOUSE_SPAWN_INTERVAL,
                    spawn
                );
            }
        };

        // Primer ratón tras un pequeño delay
        this._spawnTimer = this.time.delayedCall(800, spawn);
    }

    // ── Física y colisiones ───────────────────────────────────────────────────

    _setupPhysics() {
        // Entidades vs terreno
        this.physics.add.collider(this.mice, this.terrainLayer);
        this.physics.add.collider(this.cats, this.terrainLayer);

        // Objetos dinámicos vs terreno
        this.physics.add.collider(this.placeableObjects, this.terrainLayer);

        // Ratones vs objetos colocables (overlap para interacciones)
        this.physics.add.overlap(this.mice, this.placeableObjects, (mouse, obj) => {
            if (obj.onInteract) obj.onInteract(mouse);
        });

        this.physics.add.overlap(this.mice, this.cats, (mouse, cat) => {
            if (!mouse.sm.isAny('crying', 'rescued') && cat && cat._targetMouse !== mouse) {
                cat._targetMouse = mouse;
                cat.setState('biting');
            }
        });

        // Ratones vs zonas de madriguera
        if (this._burrowZoneObjects) {
            this._burrowZoneObjects.forEach(zone => {
                this.physics.add.overlap(this.mice, zone, (mouse) => {
                    if (!mouse.sm.isAny('crying', 'rescued')) {
                        mouse.rescue();
                    }
                });
            });
        }

        // Ratones vs camas elásticas (overlap sobre la cama)
        this.physics.add.overlap(this.mice, this.placeableObjects, (mouse, obj) => {
            if (obj instanceof Trampoline) obj.onInteract(mouse);
        });

        // Mundo: límites del mapa
        this.physics.world.setBounds(0, 0,
            CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE,
            CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE + 200
        );
    }

    // ── Input y colocación ────────────────────────────────────────────────────

    _setupInput() {
        // El ghost de colocación sigue al cursor
        this._placementGhost = this.add.rectangle(0, 0, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE, 0x00FF00, 0.35)
            .setStrokeStyle(2, 0x00FF00)
            .setVisible(false)
            .setDepth(CONFIG.DEPTH.UI - 1);

        this.input.on('pointermove', (ptr) => {
            if (this._selectedObject) {
                this._placementGhost.setPosition(ptr.worldX, ptr.worldY).setVisible(true);
                this._updateGhostValidity(ptr.worldX, ptr.worldY);
            }
        });

        this.input.on('pointerdown', (ptr) => {
            // Ignorar clic en la zona del HUD
            if (ptr.y > CONFIG.HEIGHT - CONFIG.HUD_HEIGHT) return;
            if (!this._selectedObject) return;
            this._tryPlaceObject(ptr.worldX, ptr.worldY);
        });

        // Clic derecho / Escape → cancelar selección
        this.input.keyboard.on('keydown-ESC', () => this.deselectObject());
        this.input.on('pointerdown', (ptr) => {
            if (ptr.rightButtonDown()) this.deselectObject();
        });

        // Teclas 1-6 para seleccionar objetos
        const types = ['camaElastica', 'dispensadorKits', 'afiladorUnas', 'pelota', 'microfono'];
        types.forEach((type, i) => {
            this.input.keyboard.on(`keydown-${i + 1}`, () => this.selectObject(type));
        });

        // Pausa
        this.input.keyboard.on('keydown-P', () => this._togglePause());

        // Velocidad x2
        this.input.keyboard.on('keydown-F', () => this._toggleSpeed());
        this._speedMultiplier = 1;
    }

    selectObject(type) {
        if ((this._inventory[type] || 0) <= 0) return;
        if (this._cooldowns[type] > 0) return;

        this._selectedObject = type;
        this._placementGhost.setVisible(true);

        // Notificar a UIScene
        this.events.emit('game:objectSelected', type);
    }

    deselectObject() {
        this._selectedObject = null;
        if (this._placementGhost) this._placementGhost.setVisible(false);
        this.events.emit('game:objectSelected', null);
    }

    _updateGhostValidity(worldX, worldY) {
        const tileX = Math.floor(worldX / CONFIG.TILE_SIZE);
        const tileY = Math.floor(worldY / CONFIG.TILE_SIZE);
        const valid = this._isValidPlacement(this._selectedObject, tileX, tileY);

        this._placementGhost.setFillStyle(valid ? 0x00FF00 : 0xFF0000, 0.35);
        this._placementGhost.setStrokeStyle(2, valid ? 0x00FF00 : 0xFF0000);
    }

    _updatePlacementGhost() {
        if (!this._selectedObject || !this._placementGhost.visible) return;
        // Ghost ya actualizado en pointermove; nada más que hacer aquí
    }

    _tryPlaceObject(worldX, worldY) {
        const type = this._selectedObject;
        const tileX = Math.floor(worldX / CONFIG.TILE_SIZE);
        const tileY = Math.floor(worldY / CONFIG.TILE_SIZE);

        if (!this._isValidPlacement(type, tileX, tileY)) {
            if (this.sound.get('place_error')) this.sound.play('place_error', { volume: 0.5 });
            // Feedback visual rojo
            this._placementGhost.setFillStyle(0xFF0000, 0.6);
            this.time.delayedCall(200, () => {
                if (this._placementGhost) this._placementGhost.setFillStyle(0xFF0000, 0.35);
            });
            return;
        }

        const px = tileX * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
        const py = tileY * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;

        this._placeObjectAt(type, px, py);
        this._inventory[type]--;
        if (this.sound.get('place_ok')) this.sound.play('place_ok', { volume: 0.5 });

        // Actualizar HUD
        this.events.emit('game:inventoryUpdate', {...this._inventory });

        // Si se agotó, deseleccionar
        if (this._inventory[type] <= 0) this.deselectObject();
    }

    _isValidPlacement(type, tileX, tileY) {
        if (!this.terrainLayer) return false;
        const worldX = tileX * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
        const worldY = tileY * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;

        if (!this._isPlacementAreaFree(worldX, worldY, type)) {
            return false;
        }

        switch (type) {
        case 'camaElastica':
            return Trampoline.canPlace(this.terrainLayer, tileX, tileY);
        case 'dispensadorKits':
            return ClimbingKitDispenser.canPlace(this.terrainLayer, tileX, tileY);
        case 'afiladorUnas':
            return NailSharpener.canPlace(this.terrainLayer, tileX, tileY);
        case 'pelota':
            return Ball.canPlace(this.terrainLayer, tileX, tileY);
        case 'microfono':
            return Microphone.canPlace(this.terrainLayer, tileX, tileY);
        default:
            return false;
        }
    }

    _isPlacementAreaFree(worldX, worldY, type) {
        const minDistanceByType = {
            camaElastica: 28,
            dispensadorKits: 18,
            afiladorUnas: 18,
            pelota: 16,
            microfono: 18
        };

        const minDistance = minDistanceByType[type] || 16;
        return !this.placeableObjects.getChildren().some((obj) => {
            if (!obj.active) return false;
            const dx = obj.x - worldX;
            const dy = obj.y - worldY;
            return (dx * dx + dy * dy) < (minDistance * minDistance);
        });
    }

    _placeObjectAt(type, x, y) {
        let obj;
        switch (type) {
        case 'camaElastica':
            obj = new Trampoline(this, x, y);
            break;
        case 'dispensadorKits':
            obj = new ClimbingKitDispenser(this, x, y);
            break;
        case 'afiladorUnas':
            obj = new NailSharpener(this, x, y);
            break;
        case 'pelota':
            obj = new Ball(this, x, y, () => this._startCooldown('pelota', CONFIG.BALL_COOLDOWN));
            break;
        case 'microfono':
            obj = new Microphone(this, x, y, () => this._startCooldown('microfono', CONFIG.MICROPHONE_COOLDOWN));
            break;
        }
        if (obj) {
            this.placeableObjects.add(obj, true);
            // Re-registrar colisiones para el nuevo objeto
            this.physics.add.collider(obj, this.terrainLayer);
            this.physics.add.overlap(this.mice, obj, (mouse, o) => {
                if (o.onInteract) o.onInteract(mouse);
            });
        }
    }

    // ── Cooldowns ─────────────────────────────────────────────────────────────

    _startCooldown(type, duration) {
        this._cooldowns[type] = duration;
        this.events.emit('game:cooldownStart', { type, duration });
    }

    _updateCooldowns(delta) {
        for (const type in this._cooldowns) {
            this._cooldowns[type] -= delta;
            if (this._cooldowns[type] <= 0) {
                this._cooldowns[type] = 0;
                this._inventory[type]++;
                this.events.emit('game:cooldownEnd', { type });
                this.events.emit('game:inventoryUpdate', {...this._inventory });
                delete this._cooldowns[type];
            }
        }
    }

    getCooldownRemaining(type) {
        return this._cooldowns[type] || 0;
    }

    // ── Pingüinos ─────────────────────────────────────────────────────────────

    _setupPenguinTimer() {
        this._schedulePenguin();
    }

    _schedulePenguin() {
        const delay = Phaser.Math.Between(CONFIG.PENGUIN_MIN_INTERVAL, CONFIG.PENGUIN_MAX_INTERVAL);
        this.time.delayedCall(delay, () => {
            if (!this._gameOver) this._spawnPenguin();
        });
    }

    _spawnPenguin() {
        // ¿Hay algún ratón contando chiste?
        const jokingMouse = this.mice.getChildren().find(m => m.sm && m.sm.is('joking'));

        let target = null;
        let listening = false;

        if (jokingMouse) {
            target = jokingMouse;
            listening = true;
        } else {
            // Buscar la entidad activa más cercana al centro
            target = this._findNearestEntity();
        }

        if (!target) {
            this._schedulePenguin();
            return;
        }

        const p = new Penguin(this, target.x, target.y, listening ? null : target, listening);
        this.penguins.add(p);

        // Escuchar cuando el pingüino termina
        this.events.once('penguin:done', () => {
            this._schedulePenguin();
        });
    }

    _findNearestEntity() {
        const cx = CONFIG.WIDTH / 2;
        const cy = CONFIG.HEIGHT / 2;
        let nearest = null;
        let minDist = Infinity;

        const check = (group) => {
            group.getChildren().forEach(e => {
                if (!e.active) return;
                if (e.sm && e.sm.isAny('crying', 'rescued')) return;
                const dx = e.x - cx;
                const dy = e.y - cy;
                const d = dx * dx + dy * dy;
                if (d < minDist) {
                    minDist = d;
                    nearest = e;
                }
            });
        };
        check(this.mice);
        check(this.cats);
        return nearest;
    }

    // ── Eventos internos ──────────────────────────────────────────────────────

    _setupEvents() {
        // Ratón rescatado
        this.events.on('mouse:rescued', ({ withChips }) => {
            this._rescued++;
            if (withChips) this._rescuedChips++;
            this.events.emit('game:statsUpdate', {
                rescued: this._rescued,
                rescuedChips: this._rescuedChips,
                total: this._totalMice
            });
            this._checkEndCondition();
        });

        this.events.on('mouse:inactive', () => {
            this._checkEndCondition();
        });

        // Cuando un chiste termina, los pingüinos escuchando se van
        this.events.on('mouse:jokeDone', () => {
            this.penguins.getChildren().forEach(p => {
                if (p.sm && p.sm.is('listening')) p.setState('flying_out');
            });
        });

        // Cuando se selecciona un objeto desde la UIScene
        this.events.on('ui:selectObject', (type) => this.selectObject(type));
        this.events.on('ui:deselect', () => this.deselectObject());
        this.events.on('ui:pause', () => this._togglePause());
        this.events.on('ui:speed', () => this._toggleSpeed());
        this.events.on('ui:restart', () => this._restart());
        this.events.on('ui:menu', () => this._goToMenu());
    }

    // ── Victoria / Derrota ────────────────────────────────────────────────────

    _checkEndCondition() {
        const cond = this.levelConfig.condicion;

        // ¿Ya no quedan ratones activos?
        const activeMice = this.mice.getChildren().filter(m =>
            m.active && !m.sm.isAny('crying', 'rescued')
        ).length;
        const pendingSpawn = this._spawnQueue;

        if (activeMice > 0 || pendingSpawn > 0) return; // aún hay ratones en juego

        if (this._rescued >= cond.ratonesSalvados && this._rescuedChips >= cond.conPatata) {
            this._endGame(true);
        } else {
            this._endGame(false);
        }
    }

    _endGame(victory) {
        if (this._gameOver) return;
        this._gameOver = true;

        this.time.delayedCall(1200, () => {
            const noChips = !victory &&
                this._rescued >= this.levelConfig.condicion.ratonesSalvados &&
                this._rescuedChips < this.levelConfig.condicion.conPatata;

            this.scene.stop('UIScene');
            this.scene.launch('UIScene', {
                levelConfig: this.levelConfig,
                inventory: this._inventory,
                endScreen: true,
                victory,
                noChips,
                stats: {
                    rescued: this._rescued,
                    rescuedChips: this._rescuedChips,
                    total: this._totalMice
                }
            });

            if (victory && this.sound.get('ui_victory')) {
                this.sound.stopAll();
                this.sound.play('ui_victory', { volume: 0.7 });
            } else if (!victory && this.sound.get('ui_defeat')) {
                this.sound.stopAll();
                this.sound.play('ui_defeat', { volume: 0.7 });
            }
        });
    }

    // ── Controles de flujo ────────────────────────────────────────────────────

    _togglePause() {
        if (this.physics.world.isPaused) {
            this.physics.resume();
            this.time.paused = false;
        } else {
            this.physics.pause();
            this.time.paused = true;
        }
        this.events.emit('game:pauseToggled', this.physics.world.isPaused);
    }

    _toggleSpeed() {
        this._speedMultiplier = this._speedMultiplier === 1 ? 2 : 1;
        this.physics.world.timeScale = 1 / this._speedMultiplier;
        this.time.timeScale = this._speedMultiplier;
        this.events.emit('game:speedToggled', this._speedMultiplier);
    }

    _restart() {
        this.sound.stopAll();
        this.scene.stop('UIScene');
        this.scene.restart({ level: this.levelConfig });
    }

    _goToMenu() {
        this.sound.stopAll();
        this.scene.stop('UIScene');
        this.scene.start('MenuScene');
    }
}