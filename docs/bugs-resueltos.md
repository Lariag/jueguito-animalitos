# Registro de Bugs Resueltos
## JueguitoOnlain

> **⚠️ IMPORTANTE — Tests automáticos:**
> No ejecutar las pruebas automáticas (`test_game.py`) a menos que el usuario lo pida explícitamente.
> Ver [`docs/testing.md`](testing.md) para instrucciones de uso.

---

## Bug #001 — Recursión infinita en `BaseEntity.setFrame()`

**Archivo:** `src/entities/BaseEntity.js`  
**Síntoma:** `RangeError: Maximum call stack size exceeded` / `too much recursion` al iniciar cualquier escena con entidades.  
**Estado:** ✅ Resuelto

### Causa
`BaseEntity` sobreescribía el método `setFrame(key, w, h)` de Phaser para llamar a `setTexture()`. Sin embargo, la implementación interna de Phaser en `setTexture()` llama a su vez a `setFrame()`, creando un bucle infinito de llamadas mutuas.

```js
// ❌ CÓDIGO PROBLEMÁTICO (eliminado)
setFrame(key, w, h) {
    return this.setTexture(key).setDisplaySize(w, h); // setTexture → setFrame → setTexture → ...
}
```

### Solución
Eliminar completamente el override de `setFrame()` en `BaseEntity`. El código de las subclases ya usaba `setTexture(...).setDisplaySize(...)` directamente, sin pasar por el override.

---

## Bug #002 — `body.setStatic is not a function` en objetos colocables

**Archivos:** `src/objects/PlaceableObject.js`, `src/objects/Ball.js`, `src/objects/Chips.js`  
**Síntoma:** Error en runtime al intentar colocar o crear cualquier `PlaceableObject`.  
**Estado:** ✅ Resuelto

### Causa
`Arcade Physics` (el sistema de físicas usado en el juego) **no tiene** el método `setStatic()` en los cuerpos — ese método pertenece a **Matter.js**. `Ball.js` y `Chips.js` llamaban a `this.body.setStatic(false)` tras crear el objeto.

```js
// ❌ CÓDIGO PROBLEMÁTICO (eliminado)
this.body.setStatic(false); // Arcade Physics no tiene este método
```

### Solución
Añadir un parámetro `isStatic` al constructor de `PlaceableObject` y pasarlo como segundo argumento a `scene.physics.add.existing(this, isStatic)`. Los objetos dinámicos (`Ball`, `Chips`) pasan `false`; los estáticos (por defecto) pasan `true`.

```js
// ✅ CORRECTO
class PlaceableObject extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, texture, displayW, displayH, isStatic = true) {
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this, isStatic); // segundo arg controla staticidad
        // ...
    }
}
// Ball.js: super(scene, x, y, 'ball', 20, 20, false)
// Chips.js: super(scene, x, y, 'chips_bag', 20, 24, false)
```

---

## Bug #003 — Error de sintaxis en `debug.js` (`expected expression, got '.'`)

**Archivo:** `src/debug.js`  
**Síntoma:** `[PAGEERROR] expected expression, got '.'` al cargar `index.html` en Firefox.  
**Estado:** ⚠️ Pendiente de confirmación / en investigación

### Causa probable
En la función `dump()` del módulo `GameDebug`, el operador de encadenamiento opcional `?.` (optional chaining) aparece dividido con un espacio: `mice ? .getChildren()`. Firefox lo interpreta como un operador ternario incompleto en lugar de `?.`, resultando en un error de parseo.

```js
// ❌ PROBABLE CÓDIGO PROBLEMÁTICO
console.log('Ratones:', gs.mice ? .getChildren()...);
//                             ^^^ espacio extra → no es ?.
```

### Solución esperada
Eliminar el espacio entre `?` y `.` en todas las ocurrencias dentro de `debug.js`.

---

## Bug #004 — `e[i] is not a function` (Phaser minificado)

**Archivo:** `src/scenes/GameScene.js` y dependencias  
**Síntoma:** Error en runtime en el bucle de actualización de Phaser, visible con `phaser.min.js`.  
**Estado:** 🔍 En investigación

### Contexto
Error aparece ~5 segundos después de iniciar un nivel procedural. Con Phaser no minificado (`phaser.js`) se obtiene un stack trace más legible. La causa más probable es que `_buildLevel()` (llamado dentro de la cadena `.then()` de `_loadLevelData()`) lance una excepción que era swallowed silenciosamente (no había `.catch()`).

### Cambios aplicados para diagnóstico
- Añadido `.catch(err => console.error('GameScene: error al construir el nivel —', err))` al Promise de `GameScene.create()`.
- Cambiado temporalmente `phaser.min.js` → `phaser.js` en `index.html` para obtener stack traces legibles.

### Posibles causas bajo investigación
1. El operador `?.` con espacio en `debug.js` rompe el parsing de toda la página antes de que el juego arranque (ver Bug #003).
2. Alguna llamada en `_buildLevel()` o `_setupPhysics()` recibe argumentos inválidos.
3. Doble registro de overlap `mice ↔ placeableObjects` en `_setupPhysics()` (registrado dos veces: una genérica y una específica para `Trampoline`) — ineficiente pero no debería ser un crash.
