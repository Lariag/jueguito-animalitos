# Plan de Implementación
## JueguitoOnlain

---

### Visión General

El desarrollo se divide en 8 fases secuenciales. Cada fase tiene un conjunto de entregables verificables antes de pasar a la siguiente. El objetivo de cada fase es tener algo **ejecutable en el navegador** al finalizar.

---

### Fase 0 — Documentación ✅
*Prerrequisito de todo lo demás. Completada antes de escribir código.*

**Entregables:**
- [x] `docs/spec/gdd.md`
- [x] `docs/spec/mecanicas.md`
- [x] `docs/spec/niveles.md`
- [x] `docs/spec/ui.md`
- [x] `docs/assets/imagenes.md`
- [x] `docs/assets/sonidos.md`
- [x] `docs/assets/colores-niveles.md`
- [x] `docs/implementacion/arquitectura.md`
- [x] `docs/implementacion/plan.md`

**Documentación de desarrollo (generada durante implementación):**
- [x] [`docs/bugs-resueltos.md`](../bugs-resueltos.md) — Registro de bugs encontrados y resueltos en el juego
- [x] [`docs/testing.md`](../testing.md) — Documentación de `test_game.py` y `src/debug.js`

---

### Fase 1 — Scaffolding del Proyecto
*Sin dependencias de fases anteriores de código. Se puede empezar en paralelo con la Fase 0.*

**Objetivo:** Proyecto arrancable en el navegador con una pantalla vacía de Phaser.

**Tareas:**
1. Crear `index.html`:
   - Incluir Phaser 3 CDN.
   - Incluir todos los `<script src="...">` en el orden definido en `arquitectura.md`.
   - Sin módulos ES6 (`type="module"`) para compatibilidad con `file://`.
2. Crear `src/config.js`:
   - Resolución: `WIDTH = 1280`, `HEIGHT = 720`.
   - `TILE_SIZE = 16`.
   - Tiempos de cooldown, velocidades, radios de detección.
   - Mapa de colores de nivel (hex → tipo de tile/objeto).
3. Crear `src/utils/constants.js` (re-exporta lo necesario de config.js para evitar dependencias circulares).
4. Crear `src/utils/StateMachine.js` (clase genérica de máquina de estados).
5. Crear `src/levels.js` con la lista estática de los 3 niveles (sin PNGs todavía; puede apuntar a ficheros placeholder).
6. Crear `src/main.js` con la configuración de Phaser y el listado de escenas.
7. Crear estructura de carpetas vacías: `assets/images/`, `assets/sounds/`, `assets/levels/`.

**Verificación:** Abrir `index.html` en el navegador → consola sin errores, fondo negro o de Phaser.

---

### Fase 2 — Sistema de Terreno y Parseo de Niveles
*Depende de: Fase 1.*

**Objetivo:** Cargar un PNG de nivel y mostrar el terreno en pantalla con colisiones funcionales.

**Tareas:**
1. Crear `src/level/LevelParser.js`:
   - Función `LevelParser.parse(pngUrl)` que devuelve una Promise con `{ tiles, objects }`.
   - Usa `new Image()` + canvas offscreen para leer píxeles (compatible con `file://`).
   - Primera pasada: construir array `tiles[y][x]` con tipo de tile por color.
   - Segunda pasada: flood-fill para detectar grupos de objetos/spawns.
2. Crear `src/scenes/BootScene.js` y `src/scenes/PreloadScene.js`:
   - `BootScene`: carga una imagen de loading mínima y transiciona a `PreloadScene`.
   - `PreloadScene`: carga todos los assets (imágenes, sonidos) con barra de progreso. Transiciona a `MenuScene` al terminar.
3. Crear `src/scenes/GameScene.js` (esqueleto básico):
   - `create()`: llama a `LevelParser.parse()`, luego `buildLevel(data)`.
   - `buildLevel(data)`: crea el `Phaser.Tilemaps.Tilemap` programático con los datos del parser.
   - Añadir colisiones del tilemap.
   - Mostrar una cámara básica sobre el nivel.
4. Crear `assets/levels/nivel_test.png` (80×45 px, pintado a mano en Paint con terreno básico).

**Verificación:** Abrir `index.html` → se ve el terreno parseado del PNG en pantalla, con tiles renderizados.

---

### Fase 3 — Escenas Base y Menú
*Depende de: Fase 1. Paralela con Fase 2.*

**Objetivo:** Menú principal funcional y navegación entre pantallas.

**Tareas:**
1. Crear `src/scenes/MenuScene.js`:
   - Fondo + logo + botones "Jugar" y "Modo Procedural".
   - Botón "Jugar" → `LevelSelectScene`.
   - Botón "Modo Procedural" → `ProceduralScene`.
2. Crear `src/scenes/LevelSelectScene.js`:
   - Lista de niveles de `levels.js`.
   - Cada nivel muestra nombre y condición de victoria.
   - Clic en nivel → arranca `GameScene` con el nivel seleccionado.
   - Botón "Volver" → `MenuScene`.
3. Crear `src/scenes/UIScene.js` (esqueleto):
   - Se lanza en paralelo con `GameScene` (`this.scene.launch('UIScene')`).
   - Barra inferior con paleta de objetos (sin funcionalidad aún).
   - Panel superior con contadores de ratones/patatas.
4. Crear `src/scenes/ProceduralScene.js` (esqueleto):
   - Formulario con sliders/inputs para los parámetros.
   - Botón "Generar y Jugar" (sin lógica de generación todavía).

**Verificación:** Navegación completa entre pantallas sin errores. UIScene visible sobre GameScene.

---

### Fase 4 — Entidades: Ratones y Gatos
*Depende de: Fase 2 + Fase 3.*

**Objetivo:** Ratones que caminan, caen, mueren y llegan a la madriguera. Gatos que los muerden.

**Tareas:**
1. Crear `src/utils/StateMachine.js` si no se hizo en Fase 1.
2. Crear `src/entities/BaseEntity.js`:
   - Extiende `Phaser.Physics.Arcade.Sprite`.
   - Integra `StateMachine`.
   - Método `update(time, delta)` que delega al estado actual.
3. Crear `src/entities/Mouse.js`:
   - Estados: `idle`, `walking`, `carrying`, `climbing`, `digging`, `joking`, `crying`, `rescued`.
   - IA: caminar en una dirección, detectar borde, detectar suelo, detectar madriguera.
   - Física: gravedad, colisión con tilemap.
   - Al caer más del umbral → `crying`.
   - Al tocar madriguera → `rescued`, emite evento.
4. Crear `src/entities/Cat.js`:
   - Estados: `sitting`, `walking`, `jumping`, `stunned`, `biting`.
   - IA: patrullar zona, detectar ratón cercano, morder.
   - La zona del gato se define en su instanciación (radio en tiles).
5. En `GameScene`:
   - Spawn de ratones desde la zona de inicio con intervalo.
   - Spawn de gatos en sus posiciones.
   - Registrar colisiones ratón-tilemap, gato-tilemap.
   - Registrar overlap ratón-gato → `cat.bite(mouse)`.
   - Registrar overlap ratón-madriguera → rescate.
   - Evaluar condición de victoria/derrota tras cada rescate o muerte.

**Verificación:** Los ratones salen, caminan, caen en agujeros, el gato los muerde, los rescatados entran en la madriguera. La condición de victoria/derrota se detecta.

---

### Fase 5 — Objetos Colocables
*Depende de: Fase 4.*

**Objetivo:** El jugador puede colocar objetos y los ratones interactúan con ellos.

**Tareas:**
1. Crear `src/objects/PlaceableObject.js` (clase base).
2. Implementar colocación en `GameScene` + `UIScene`:
   - Clic en paleta → selecciona objeto.
   - Ghost del objeto sigue al cursor.
   - Validación de posición en tiempo real (verde/rojo).
   - Clic en escenario → coloca si es válido, actualiza inventario.
3. Implementar cada objeto (uno a uno, en orden de complejidad):
   - `Chips.js`: ratón la recoge, pasa a `carrying`.
   - `Trampoline.js`: rebote con conservación de energía.
   - `ClimbingKitDispenser.js` + lógica de escalada en `Mouse.js`.
   - `NailSharpener.js` + lógica de excavación en `Mouse.js` + destrucción de tiles.
   - `Ball.js`: físicas de rodadura, interacción con gatos y ratones.
   - `Microphone.js`: ratón cuenta chiste, sistema de cooldown.
4. Implementar sistema de cooldown en `GameScene`.
5. Actualizar `UIScene` con contadores de inventario y cooldowns.

**Verificación:** Cada objeto colocable funciona según su especificación en `mecanicas.md`.

---

### Fase 6 — Pingüinos
*Depende de: Fase 4.*

**Objetivo:** Los pingüinos aparecen, molestan y se van.

**Tareas:**
1. Crear `src/entities/Penguin.js`:
   - Estados: `offscreen`, `flying_in`, `grabbing`, `transporting`, `releasing`, `flying_out`, `listening`.
   - Volar hacia objetivo (más cercano o ratón con micrófono).
   - Agarrar entidad y transportarla a posición aleatoria.
2. En `GameScene`:
   - Timer aleatorio (15-30 s) → instanciar pingüino.
   - Detectar si hay ratón en estado `joking` → asignar `listening`.
   - Al terminar la acción del pingüino → destruir instancia, reiniciar timer.

**Verificación:** Pingüino aparece cada 15-30 s, va a la entidad más cercana (o al chiste), la mueve y se va.

---

### Fase 7 — Modo Procedural
*Depende de: Fase 5 + Fase 6.*

**Objetivo:** El modo procedural genera niveles jugables desde la configuración de parámetros.

**Tareas:**
1. Crear `src/level/LevelGenerator.js`:
   - Implementar algoritmo de generación definido en `niveles.md`.
   - Devuelve el mismo formato que `LevelParser.parse()`.
2. Completar `src/scenes/ProceduralScene.js`:
   - Sliders/inputs funcionales para todos los parámetros.
   - Botón "Generar y Jugar" → llama a `LevelGenerator.generate(params)` → lanza `GameScene`.
3. Verificar que `GameScene` acepta datos generados igual que datos parseados (misma interfaz).

**Verificación:** Generar nivel con parámetros variados → nivel jugable en cada caso.

---

### Fase 8 — Niveles y Polish
*Depende de: Fases 1-7.*

**Objetivo:** Juego completo con niveles reales, animaciones, sonidos y detalles visuales.

**Tareas:**
1. Diseñar los 3 PNGs de niveles usando la paleta de `colores-niveles.md`.
   - `assets/levels/nivel_01.png`
   - `assets/levels/nivel_02.png`
   - `assets/levels/nivel_03.png`
2. Incorporar todos los sprites definitivos (generados por IA según `imagenes.md`).
3. Incorporar todos los sonidos (según `sonidos.md`).
4. Añadir animaciones a todas las entidades y objetos.
5. Implementar VFX: polvo, estrellitas, corazones.
6. Implementar burbujas de diálogo para los chistes.
7. Implementar pantallas de victoria y derrota con animaciones.
8. Añadir música de fondo (loop) con transiciones suaves entre pantallas.
9. Implementar desplazamiento de cámara si el nivel es más ancho que la pantalla.
10. Pruebas de regresión completas: cada mecánica, cada nivel.
11. Ajuste de balance: velocidades, tiempos, posiciones en los niveles.

**Verificación final:**
- Abrir `index.html` directamente en Chrome y Firefox.
- Jugar los 3 niveles de principio a fin.
- Probar el modo procedural con parámetros extremos.
- Sin errores en la consola del navegador.
- Sin cuelgues ni pérdidas de memoria evidentes tras 5 minutos de juego.

---

### Dependencias entre Fases

```
Fase 0 (Docs)
    │
    ▼
Fase 1 (Scaffolding) ──────────────────────┐
    │                                       │
    ▼                                       ▼
Fase 2 (Terreno + Parser)           Fase 3 (Escenas + Menú)
    │                                       │
    └───────────────┬───────────────────────┘
                    ▼
            Fase 4 (Ratones + Gatos)
                    │
            ┌───────┴────────┐
            ▼                ▼
    Fase 5 (Objetos)   Fase 6 (Pingüinos)
            │                │
            └───────┬────────┘
                    ▼
            Fase 7 (Procedural)
                    │
                    ▼
            Fase 8 (Niveles + Polish)
```

---

### Notas Importantes

- **Sprites placeholder:** durante las fases 1-7, usar rectángulos de color o imágenes placeholder para no bloquear el desarrollo mientras se generan los sprites finales.
- **Sonidos placeholder:** usar `Phaser.Sound.NoAudioSoundManager` o simplemente no llamar a los métodos de audio hasta la Fase 8.
- **Servidor local:** para evitar problemas con `file://` y las imágenes de nivel, arrancar un servidor estático simple durante el desarrollo:
  ```
  python -m http.server 8080
  # o usar la extensión "Live Server" de VS Code
  ```
- **Control de versiones:** se recomienda usar git desde el inicio. Hacer commits al finalizar cada fase.
