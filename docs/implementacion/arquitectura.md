# Arquitectura Técnica
## JueguitoOnlain

---

### 1. Stack Tecnológico

| Componente | Tecnología | Versión |
|---|---|---|
| Motor de juego | Phaser.js 3 | 3.88.x (CDN) |
| Lenguaje | JavaScript (ES6+, módulos via `<script type="module">`) | — |
| Física | Phaser Arcade Physics (integrada en Phaser 3) | — |
| Renderizado | WebGL (Phaser, con fallback a Canvas 2D) | — |
| Parseo de niveles | HTML5 Canvas API (offscreen) | — |
| Fuentes | Google Fonts CDN (Press Start 2P, Pixelify Sans) | — |
| Audio | Phaser Sound Manager (Web Audio API) | — |
| Ejecución | Navegador local (`file://` o servidor estático simple) | — |

**Sin Node.js, sin bundler, sin dependencias de servidor.**

---

### 2. Estructura de Ficheros

```
JueguitoOnlain/
├── index.html                        ← Punto de entrada; carga Phaser CDN y src/main.js
├── ideas.md
├── docs/
│   ├── spec/
│   │   ├── gdd.md
│   │   ├── mecanicas.md
│   │   ├── niveles.md
│   │   └── ui.md
│   ├── assets/
│   │   ├── imagenes.md
│   │   ├── sonidos.md
│   │   └── colores-niveles.md
│   └── implementacion/
│       ├── arquitectura.md           ← Este fichero
│       └── plan.md
├── src/
│   ├── main.js                       ← Config de Phaser + instanciación del juego
│   ├── config.js                     ← Constantes globales (resolución, tile size, tiempos...)
│   ├── levels.js                     ← Lista estática de niveles (hardcodeada)
│   ├── scenes/
│   │   ├── BootScene.js              ← Carga mínima de assets, transición a PreloadScene
│   │   ├── PreloadScene.js           ← Carga todos los assets, barra de progreso
│   │   ├── MenuScene.js              ← Menú principal
│   │   ├── LevelSelectScene.js       ← Selección de nivel
│   │   ├── GameScene.js              ← Bucle principal de juego
│   │   ├── UIScene.js                ← HUD (overlay, escena paralela a GameScene)
│   │   └── ProceduralScene.js        ← Configuración y arranque del modo procedural
│   ├── entities/
│   │   ├── BaseEntity.js             ← Clase base: física, estados, animaciones
│   │   ├── Mouse.js                  ← Ratón bebé (7 estados, IA)
│   │   ├── Cat.js                    ← Gato bebé (5 estados, IA por zona)
│   │   └── Penguin.js                ← Pingüino (6 estados, timer global)
│   ├── objects/
│   │   ├── PlaceableObject.js        ← Clase base para objetos colocables
│   │   ├── Trampoline.js
│   │   ├── ClimbingKitDispenser.js
│   │   ├── NailSharpener.js
│   │   ├── Ball.js
│   │   ├── Microphone.js
│   │   └── Chips.js
│   ├── level/
│   │   ├── LevelParser.js            ← PNG → datos de tilemap + lista de objetos/entidades
│   │   └── LevelGenerator.js         ← Generación procedural de datos de nivel
│   └── utils/
│       ├── constants.js              ← Re-exporta config.js; constantes de color de nivel PNG
│       └── StateMachine.js           ← Clase genérica de máquina de estados finitos
├── assets/
│   ├── images/                       ← Todos los sprites PNG (ver imagenes.md)
│   ├── sounds/                       ← Todos los sonidos OGG+MP3 (ver sonidos.md)
│   └── levels/                       ← PNGs de niveles (nivel_01.png, nivel_02.png, ...)
```

---

### 3. Arquitectura de Escenas Phaser

Phaser 3 ejecuta las escenas en una pila. Las escenas pueden ejecutarse en paralelo (overlay).

```
┌─────────────────────────────────────────────────────┐
│                   PHASER GAME                       │
│                                                     │
│  BootScene ──► PreloadScene ──► MenuScene           │
│                                    │                │
│                             LevelSelectScene        │
│                                    │                │
│                    ┌───────────────┤                │
│                    │               │                │
│              GameScene      ProceduralScene         │
│            (bucle juego)    (config + genera)       │
│                 │                  │                │
│           UIScene (overlay, corre en paralelo)      │
│                 │                                   │
│         Pantalla Victoria/Derrota (overlay)         │
└─────────────────────────────────────────────────────┘
```

**Comunicación entre escenas:** mediante `this.scene.get('UIScene').events.emit(...)` o el `EventEmitter` global de Phaser.

---

### 4. Sistema de Terreno

#### 4.1 Tilemap Dinámico
- El terreno se almacena como un `Phaser.Tilemaps.Tilemap` creado programáticamente (no desde fichero Tiled).
- Cada tile es de **16×16 px**.
- El mapa es de **80×45 tiles** (1280×720 px).
- Se usa un único layer de tiles con colisión activada (`setCollisionByExclusion([-1])`).

#### 4.2 Modificación de Terreno (Excavación)
```javascript
// Cuando un ratón excava en columna x, fila y:
tilemap.removeTileAt(x, y, true);  // true = recalcular colisiones
// Actualizar colliders afectados
```
- La eliminación de tiles en tiempo real es soportada nativamente por Phaser Arcade Physics.
- El tile visualmente desaparece y su colisión se desactiva.

#### 4.3 Representación Visual del Terreno
- Tile `tile_ground.png` para tiles interiores.
- Tile `tile_ground_top.png` para tiles con espacio vacío arriba (borde superior).
- La selección de variante visual se realiza tras parsear el nivel, evaluando los tiles vecinos.

---

### 5. Sistema de Entidades

#### 5.1 Clase BaseEntity
```javascript
class BaseEntity extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture) { ... }
  setState(newState) { ... }      // Cambia estado, activa animación, emite eventos
  update(time, delta) { ... }     // Llamado cada frame desde GameScene
  onStateEnter(state) { ... }     // Hook override en subclases
  onStateExit(state) { ... }      // Hook override en subclases
}
```

#### 5.2 StateMachine
`StateMachine.js` es una clase genérica:
```javascript
class StateMachine {
  constructor(owner) { ... }
  addState(name, { onEnter, onUpdate, onExit }) { ... }
  transition(name) { ... }
  update(time, delta) { ... }
}
```
Cada entidad instancia su propio StateMachine.

#### 5.3 Grupos de Entidades en GameScene
```javascript
this.mice    = this.add.group({ classType: Mouse });
this.cats    = this.add.group({ classType: Cat });
this.penguins = this.add.group({ classType: Penguin });
this.objects = this.add.group();  // Objetos colocados
```
Las colisiones se registran con `this.physics.add.collider(...)` y `this.physics.add.overlap(...)`.

---

### 6. Sistema de Parseo de Niveles (LevelParser.js)

```javascript
class LevelParser {
  static async parse(scene, pngUrl) {
    // 1. Cargar imagen con fetch/Image
    // 2. Dibujar en canvas offscreen 80×45
    // 3. getImageData → array de píxeles RGBA
    // 4. Primera pasada: construir array de tiles
    // 5. Segunda pasada: flood-fill para objetos
    // 6. Retornar { tiles: Uint8Array, objects: Array<{type, x, y}> }
  }
}
```

El resultado se pasa a `GameScene.buildLevel(data)`, que instancia el tilemap y las entidades.

---

### 7. Sistema de Objetos Colocables

#### 7.1 PlaceableObject (base)
```javascript
class PlaceableObject extends Phaser.GameObjects.Sprite {
  get placementRule() { }           // Devuelve función de validación
  get hasCooldown() { }             // Boolean
  get cooldownTime() { }            // ms
  onPlaced(scene, x, y) { }        // Lógica al colocarse
  onInteract(entity) { }           // Lógica al interactuar con una entidad
  startCooldown() { }              // Desactiva el objeto, emite evento a UI
}
```

#### 7.2 Validación de Colocación en GameScene
```javascript
// Al hacer clic en el escenario con un objeto seleccionado:
const tileX = Math.floor(worldX / TILE_SIZE);
const tileY = Math.floor(worldY / TILE_SIZE);
const valid = selectedObject.placementRule(tilemap, tileX, tileY);
if (valid) {
  placeObject(selectedObject, worldX, worldY);
  inventory[selectedObject.type]--;
  updateHUD();
}
```

---

### 8. Sistema de Cooldown

- Los objetos en cooldown son rastreados en `GameScene.cooldowns: Map<string, number>`.
- En cada update: `cooldowns.forEach((remaining, key) => ...)`.
- Al llegar a 0, se emite evento `'cooldown:ready'` → la UIScene actualiza el HUD.

---

### 9. Sistema de Pingüinos

- `GameScene` mantiene un timer (`this.penguinTimer`) con un delay aleatorio de 15-30 s.
- Al dispararse: busca la entidad activa más cercana (o el ratón que está contando chistes).
- Instancia un `Penguin` fuera de pantalla y le asigna su objetivo.
- Al terminar, el `Penguin` se destruye y el timer se reinicia con un nuevo delay aleatorio.

---

### 10. Comunicación UIScene ↔ GameScene

| Evento | Emisor | Receptor | Dato |
|---|---|---|---|
| `game:mouse_rescued` | GameScene | UIScene | `{ withChips: bool }` |
| `game:victory` | GameScene | UIScene | `{ mice, chips, time }` |
| `game:defeat` | GameScene | UIScene | `{ mice, chips }` |
| `ui:object_selected` | UIScene | GameScene | `{ type: string }` |
| `ui:place_object` | UIScene | GameScene | `{ type, x, y }` |
| `game:cooldown_start` | GameScene | UIScene | `{ type, duration }` |
| `game:cooldown_end` | GameScene | UIScene | `{ type }` |
| `game:inventory_update` | GameScene | UIScene | `{ inventory }` |

---

### 11. Consideraciones de Compatibilidad

- **file:// protocol:** Phaser y los assets estáticos funcionan en `file://`. El parseo de PNG usa `fetch()` que **no funciona en `file://`** en algunos navegadores (Chrome bloquea por CORS). Alternativa: usar `new Image()` + `drawImage()` en un canvas local, que sí funciona en `file://`.
- **Módulos ES6 en `file://`:** Chrome bloquea `import`/`export` en `file://`. Soluciones:
  1. Usar un servidor estático mínimo (`python -m http.server` o la extensión Live Server de VS Code).
  2. No usar módulos ES6; cargar cada fichero con `<script src="...">` en orden en el HTML.
  - **Decisión adoptada:** opción 2 (sin módulos, scripts en orden en `index.html`) para máxima compatibilidad sin Node.js.
- **Sprites IA con dimensiones variables:** siempre aplicar `.setDisplaySize(w, h)` tras cargar un sprite. Las dimensiones objetivo están en `imagenes.md`.

---

### 12. Orden de Carga de Scripts en index.html

```html
<!-- Phaser CDN -->
<script src="https://cdn.jsdelivr.net/npm/phaser@3.88.0/dist/phaser.min.js"></script>

<!-- Utils y config (sin dependencias) -->
<script src="src/utils/constants.js"></script>
<script src="src/utils/StateMachine.js"></script>
<script src="src/config.js"></script>

<!-- Datos de niveles -->
<script src="src/levels.js"></script>

<!-- Parseo y generación -->
<script src="src/level/LevelParser.js"></script>
<script src="src/level/LevelGenerator.js"></script>

<!-- Entidades (base primero) -->
<script src="src/entities/BaseEntity.js"></script>
<script src="src/entities/Mouse.js"></script>
<script src="src/entities/Cat.js"></script>
<script src="src/entities/Penguin.js"></script>

<!-- Objetos colocables (base primero) -->
<script src="src/objects/PlaceableObject.js"></script>
<script src="src/objects/Trampoline.js"></script>
<script src="src/objects/ClimbingKitDispenser.js"></script>
<script src="src/objects/NailSharpener.js"></script>
<script src="src/objects/Ball.js"></script>
<script src="src/objects/Microphone.js"></script>
<script src="src/objects/Chips.js"></script>

<!-- Escenas (orden de dependencia) -->
<script src="src/scenes/BootScene.js"></script>
<script src="src/scenes/PreloadScene.js"></script>
<script src="src/scenes/MenuScene.js"></script>
<script src="src/scenes/LevelSelectScene.js"></script>
<script src="src/scenes/UIScene.js"></script>
<script src="src/scenes/GameScene.js"></script>
<script src="src/scenes/ProceduralScene.js"></script>

<!-- Punto de entrada (último) -->
<script src="src/main.js"></script>
```
