# Infraestructura de Testing
## JueguitoOnlain

> **⚠️ REGLA DE ORO:** No ejecutar las pruebas automáticas a menos que el usuario lo pida explícitamente.

Los tests son costosos (abren Firefox, tardan ~25-30 segundos) y pueden interferir con el estado del sistema durante el desarrollo. Solo lanzarlos cuando se quiera verificar un flujo concreto.

---

## 1. `test_game.py` — Test de extremo a extremo con Playwright

### Propósito
Verificar flujos completos del juego ejecutándose en un navegador real (Firefox), sin depender de clics manuales. Detecta errores de consola y excepciones no capturadas de JavaScript.

### Requisitos
- Python 3.x
- `playwright` instalado: `pip install playwright && playwright install firefox`
- El juego no necesita un servidor externo; el script levanta uno en `localhost:8765`

### Ejecución
```bash
cd G:\Projects\JueguitoOnlain
python test_game.py
```

El resultado se imprime por stdout. Para guardarlo en fichero:
```bash
python test_game.py > test_result.txt 2>&1
```

### Estructura del script

| Fase | Descripción |
|------|-------------|
| Arranque | Levanta `http.server` en puerto 8765 en background |
| Fase 1 | Carga `index.html` y espera 3 s para que pasen Boot + Preload + Menu |
| Fase 2 | Inyecta JS directamente: `game.scene.start('GameScene', { level: LEVELS[0] })` |
| Fase 3 | Polling cada 500 ms (máx. 10 s) hasta que `gs._ready && gs.terrainLayer` sean truthy |
| Fase 4 | Busca el primer tile vacío con suelo sólido debajo (evita zona HUD) |
| Fase 5 | Inyecta JS para seleccionar `camaElastica` y verifica `_selectedObject` |
| Fase 6 | Simula movimiento de ratón + clic en coordenadas DOM escaladas |
| Fase 7 | Comprueba que `placeableObjects.getLength()` aumentó en 1 |
| Fase 8 | Espera 5 s adicionales para observar errores tardíos en consola |
| Resumen | Imprime conteo de errores, warnings y log completo |

### Captura de errores
El script escucha dos eventos de Playwright:
- `page.on("console")` — captura `console.log`, `console.error`, `console.warn`
- `page.on("pageerror")` — captura excepciones JavaScript no capturadas

Los errores se clasifican en `errors[]` y `warnings[]` y se muestran en el resumen final.

### Consideraciones de coordenadas
El canvas de Phaser se escala con `Phaser.Scale.FIT`. Las coordenadas del juego (0–1280, 0–720) se convierten a coordenadas DOM así:
```python
scale_x = box["width"]  / 1280
scale_y = box["height"] / 720
dom_x = box["x"] + game_x * scale_x
dom_y = box["y"] + game_y * scale_y
```

### Problemas conocidos y workarounds
- **`window.game` no disponible al evaluar JS** → Phaser tarda ~3 s en arrancar; la Fase 1 espera ese tiempo antes de intentar acceder.
- **GameScene no lista tras inyectar start** → El `.then()` de `_loadLevelData` es una microtask; se resuelve casi inmediatamente, pero la Fase 3 hace polling por si acaso.
- **Codificación de salida** → PowerShell + `Tee-Object` escribe UTF-16; usar redirección directa (`> test_result.txt`) o dejar que Python escriba el fichero.

---

## 2. `src/debug.js` — Utilidades de depuración en navegador

### Propósito
Objeto global `GameDebug` disponible en la consola del navegador para inspeccionar y manipular el estado del juego en tiempo real sin recargar la página.

### Disponibilidad
Solo se carga si `src/debug.js` está incluido en `index.html` (antes de `main.js`). En el estado actual **sí está incluido** para facilitar el desarrollo.

> Eliminarlo de `index.html` antes de un despliegue en producción.

### API

#### Acceso a instancias
| Función | Descripción |
|---------|-------------|
| `GameDebug.getGame()` | Devuelve la instancia de `Phaser.Game` (`window.game`) |
| `GameDebug.getScene(key)` | Devuelve la escena con la clave dada |
| `GameDebug.getGS()` | Atajo para `getScene('GameScene')` |

#### Simulación de input
| Función | Descripción |
|---------|-------------|
| `GameDebug.pressKey(code)` | Simula `keydown` + `keyup` en `window` (ej. `'Digit1'`) |
| `GameDebug.pointerAt(gx, gy, type)` | Simula evento de puntero en coordenadas del juego (`'move'`/`'down'`/`'up'`) |
| `GameDebug.clickAt(gx, gy)` | Simula move → down → up en coordenadas del juego |

#### Tilemap
| Función | Descripción |
|---------|-------------|
| `GameDebug.getTile(tx, ty)` | Índice del tile en posición de tile, o `-1` si vacío |
| `GameDebug.findSolidFloorTile()` | Primer tile vacío con suelo sólido debajo; devuelve `{tileX, tileY, gameX, gameY}` o `null` |

#### Acciones de juego
| Función | Descripción |
|---------|-------------|
| `GameDebug.selectSlot(n)` | Selecciona el slot 1–6 de la paleta vía tecla |
| `GameDebug.autoPlace(type)` | Selecciona un objeto e intenta colocarlo en la primera posición válida |
| `GameDebug.setInventory(type, count)` | Fuerza la cantidad de un objeto en `_inventory` |
| `GameDebug.spawnMouse()` | Spawea un ratón inmediatamente en la primera zona de inicio |

#### Inspección
| Función | Descripción |
|---------|-------------|
| `GameDebug.dump()` | Vuelca estado completo (ratones, gatos, objetos, inventario…) en `console.group` |
| `GameDebug.printMap(sx, sy, w, h)` | Imprime en consola un mapa ASCII de la zona dada del tilemap |

### Uso típico en la consola del navegador
```js
// Ver estado actual
GameDebug.dump()

// Spawear un ratón de prueba
GameDebug.spawnMouse()

// Añadir trampolín al inventario y colocarlo automáticamente
GameDebug.setInventory('camaElastica', 3)
GameDebug.autoPlace('camaElastica')

// Buscar una posición válida a mano
GameDebug.findSolidFloorTile()
// → { tileX: 12, tileY: 37, gameX: 200, gameY: 600 }

// Simular tecla
GameDebug.pressKey('Digit1')

// Simular clic en el juego
GameDebug.clickAt(400, 580)
```

### Uso desde `test_game.py`
`page.evaluate()` puede llamar a `GameDebug` directamente:
```python
pos = await page.evaluate("() => GameDebug.findSolidFloorTile()")
await page.evaluate("() => GameDebug.setInventory('camaElastica', 2)")
await page.evaluate("() => GameDebug.autoPlace('camaElastica')")
```
