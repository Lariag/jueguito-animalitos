# Paleta de Colores para Diseño de Niveles
## JueguitoOnlain

Este documento define la paleta exacta de colores que debe usarse al diseñar niveles en Paint u otro editor de imagen.

**Formato de nivel:** PNG de **80 × 45 píxeles** (1 píxel = 1 tile de 16×16 en el juego).  
**Guardar siempre como PNG** (nunca JPEG: los artefactos de compresión rompen los colores).

---

### Paleta de Colores

| Color | Hex | R, G, B | Nombre | Tipo | Comportamiento |
|---|---|---|---|---|---|
| 🟫 | `#6B4226` | 107, 66, 38 | **Terreno** | Tile sólido | Colisionable, caminable, excavable. Se usa para todo el suelo y plataformas. |
| 🟩 | `#90EE90` | 144, 238, 144 | **Zona de inicio** | Tile sólido + trigger | Colisionable. Los ratones aparecen aquí al inicio del nivel. El grupo conectado más grande en esta dirección determina la zona completa. |
| 🟥 | `#8B0000` | 139, 0, 0 | **Madriguera** | Tile sólido + trigger | Colisionable. Los ratones que entran quedan rescatados. |
| 🟧 | `#FF6600` | 255, 102, 0 | **Spawn de gato** | Marcador | Sin colisión propia. Se calcula el centroide del grupo de píxeles conectados y se instancia un gato ahí. |
| 🟨 | `#FFD700` | 255, 215, 0 | **Patatas fritas** | Marcador | Sin colisión propia. Se coloca una bolsa de patatas fritas en el centroide del grupo. |
| 🟤 | `#D2B48C` | 210, 180, 140 | **Pared de fondo** | Tile decorativo | Colisionable (solo para kits de escalada). Sin colisión para entidades de forma normal. Siempre escalable. |
| ⬜ | Cualquier otro | — | **Vacío / Cielo** | Sin tile | No genera colisión ni objeto. El fondo por defecto del editor (blanco `#FFFFFF`) también es vacío. |

---

### Reglas de Detección de Objetos

El parser del juego usa **flood-fill 4-direccional** para detectar grupos de píxeles del mismo color:

1. Al encontrar el primer píxel de un color de marcador (gato, patata), inicia un flood-fill.
2. Recoge todos los píxeles adyacentes (arriba, abajo, izquierda, derecha) del mismo color exacto.
3. Calcula el **centroide** (media de coordenadas X e Y de todos los píxeles del grupo).
4. Instancia el objeto correspondiente en la posición centroide del grupo.
5. Marca todos esos píxeles como procesados (no se analizarán de nuevo).

Esto significa que:
- Un punto de 1×1 píxel crea un objeto/spawn exactamente ahí.
- Un blob de 3×3 píxeles crea un objeto en su centro.
- Puedes dibujar formas de cualquier tamaño; solo importa el centroide.

---

### Reglas Específicas por Color

#### Terreno (`#6B4226`)
- Cada píxel individual de terreno genera un tile sólido de 16×16 px en la posición correspondiente.
- No hay detección de grupo; cada píxel es un tile independiente.

#### Zona de Inicio (`#90EE90`)
- Actúa como terreno (colisionable), pero también registra la zona donde aparecerán los ratones.
- Los ratones spawnean en el borde superior de la zona, de izquierda a derecha, con el intervalo de salida definido en la configuración del nivel.
- Se recomienda un bloque de al menos 2-3 píxeles de anchura.

#### Madriguera (`#8B0000`)
- Actúa como terreno (colisionable), pero tiene un collider trigger en su borde izquierdo (o el lado que mira al interior del nivel).
- Cuando una entidad entra en el trigger → se cuenta como rescatada.
- Se recomienda un bloque de al menos 2 píxeles de anchura para la entrada.

#### Spawn de Gato (`#FF6600`)
- El gato spawneará en el centroide del grupo, encima del tile de terreno más próximo debajo.
- Si no hay terreno bajo el centroide, el gato caerá hasta encontrar suelo.
- Recomendación: dibujar el marcador directamente sobre o adyacente al tile de terreno donde debe estar el gato.

#### Patatas Fritas (`#FFD700`)
- La bolsa de patatas aparece en el centroide del grupo.
- Si el centroide está en el aire, la bolsa caerá por gravedad al suelo más cercano.

#### Pared de Fondo (`#D2B48C`)
- Opcional. Si no se pinta, la pared de fondo se genera automáticamente (toda la columna izquierda y derecha, o un fondo constante).
- Permite controlar qué zonas son escalables con el kit de escalada.

---

### Guía Rápida para Diseñar en Paint

```
Paso 1: Archivo → Nuevo → Ancho: 80, Alto: 45 píxeles
Paso 2: Zoom al máximo (800% o más)
Paso 3: Activar cuadrícula si está disponible (Ver → Cuadrícula de píxeles)
Paso 4: Añadir los colores de la paleta a los colores personalizados de Paint:
         Usa Editar colores → Valores R,G,B → Añadir a colores personalizados
Paso 5: Pintar de abajo a arriba:
         - Suelo base con #6B4226 (fila 40-44 aproximadamente)
         - Zona de inicio a la izquierda con #90EE90
         - Madriguera a la derecha con #8B0000
         - Plataformas adicionales con #6B4226
         - Gatos con #FF6600 sobre terreno
         - Patatas con #FFD700
Paso 6: Guardar como → PNG (24-bit) → nombre: nivel_XX.png
Paso 7: Registrar el nivel en src/levels.js
```

---

### Ejemplo Visual

```
(80 píxeles de ancho, 45 de alto — aquí representado a escala reducida)

................................................................................................
................................................................................................  ← Cielo (blanco o cualquier otro)
................................................................................................
...FF6600...............................................FFD700..FFD700.........................
...FF6600.....6B4226.6B4226.6B4226.....................6B4226..6B4226.........................
90EE90.90EE90.6B4226.................................6B4226..8B0000.8B0000....................
90EE90.90EE90.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.8B0000.8B0000.................
6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226...........
6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226.6B4226...........
```

*En este ejemplo: ratones spawnean a la izquierda (verde), un gato está en la segunda plataforma (naranja), las patatas están en la plataforma media (amarillo), y la madriguera está a la derecha (rojo oscuro).*
