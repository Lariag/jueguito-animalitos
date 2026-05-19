# Diseño de Niveles
## JueguitoOnlain

---

### 1. Formato de los Niveles

Cada nivel es un fichero **PNG de 80 × 45 píxeles** (1 px = 1 tile de 16×16 en juego).  
Los niveles se diseñan en cualquier editor de imagen (Paint, GIMP, etc.) usando la paleta definida en `../assets/colores-niveles.md`.

El `LevelParser.js` lee el PNG en un `<canvas>` offscreen y convierte cada píxel en un tile del tilemap o en un objeto del escenario.

**Ficheros de nivel:** ubicados en `assets/levels/nivel_XX.png`.

---

### 2. Mapa de Colores → Tiles/Objetos

Ver la referencia completa en `../assets/colores-niveles.md`. Resumen:

| Color (hex) | Nombre | Tipo |
|---|---|---|
| `#6B4226` | Terreno | Tile sólido, colisionable, excavable |
| `#90EE90` | Zona inicio ratones | Tile sólido + trigger de spawn de ratones |
| `#8B0000` | Madriguera | Tile sólido + trigger de objetivo |
| `#FF6600` | Gato (spawn) | Tile transparente + spawn de gato (centro del grupo) |
| `#FFD700` | Patata fritas | Tile transparente + objeto recogible |
| `#D2B48C` | Pared de fondo | Tile decorativo, siempre escalable |
| Cualquier otro | Vacío/cielo | Sin tile, sin colisión |

**Detección de objetos por grupo de píxeles conectados:**  
Para los colores de spawn (gato, ratón, madriguera, patata), el parser detecta **todos los píxeles del mismo color que están conectados** (flood-fill 4-direccional), calcula su centroide y coloca un único objeto en esa posición.

Esto permite dibujar formas de cualquier tamaño para marcar zonas; el objeto se instancia en el centro del grupo.

---

### 3. Algoritmo de Parseo (LevelParser.js)

```
1. Cargar el PNG en un <canvas> offscreen de 80×45 px.
2. Leer el ImageData (array de píxeles RGBA).
3. Primera pasada — terreno:
   a. Por cada píxel, si el color coincide con Terreno o Pared de fondo:
      → añadir tile al array de tilemap en posición (x, y).
4. Segunda pasada — objetos:
   a. Mantener un array `visited` de 80×45.
   b. Por cada píxel no visitado con color de objeto:
      → flood-fill para encontrar todos los píxeles conectados del mismo color.
      → calcular centroide (media de x e y de todos los píxeles del grupo).
      → registrar el objeto con su tipo y posición centroide.
      → marcar todos esos píxeles como visitados.
5. Construir el Phaser Tilemap con el array de terreno.
6. Instanciar entidades y objetos en las posiciones registradas.
7. Aplicar la configuración del nivel (ratones totales, condición de victoria, objetos disponibles).
```

---

### 4. Configuración de Nivel (levels.js)

Cada nivel en `levels.js` es un objeto con:

```javascript
{
  id: 'nivel_01',
  nombre: 'La siesta interrumpida',
  png: 'assets/levels/nivel_01.png',
  ratones: 5,                    // Total de ratones que aparecen
  intervaloSalida: 1000,         // ms entre salida de cada ratón
  condicion: {
    ratonesSalvados: 3,          // Mínimo de ratones que deben llegar
    conPatata: 2,                // De esos, mínimo con patata
  },
  umbralCaidaSegura: 3,          // tiles (default 3)
  objetosDisponibles: {
    camaElastica: 2,
    dispensadorKits: 1,
    afiladorUnas: 0,
    pelota: 1,
    microfono: 1,
    patasExtra: 2,
  },
  // Modo procedural: no tiene png, usa LevelGenerator.js
}
```

---

### 5. Niveles Planificados (Prototipo)

#### Nivel 01 — La Siesta Interrumpida
- **Descripción:** Un nivel sencillo introductorio. Terreno amplio con un agujero en el medio y un gato al fondo. Las patatas están al otro lado del agujero.
- **Objetivo:** Salvar 3 de 5 ratones con al menos 2 patatas.
- **Objetos:** 2 camas elásticas, 1 dispensador de kits, 1 micrófono.
- **Enseña:** Uso de cama elástica y kits de escalada.
- **Fichero:** `assets/levels/nivel_01.png`

#### Nivel 02 — Escalada Extrema (Para Bebés)
- **Descripción:** Plataformas a diferentes alturas. Los ratones deben subir usando kits de escalada y evitar a dos gatos en plataformas intermedias.
- **Objetivo:** Salvar 4 de 6 ratones con al menos 3 patatas.
- **Objetos:** 3 dispensadores de kits, 1 pelota, 1 micrófono.
- **Enseña:** Estrategia de kits en niveles verticales, uso de la pelota para apartar al gato.
- **Fichero:** `assets/levels/nivel_02.png`

#### Nivel 03 — El Gran Queso
- **Descripción:** Nivel largo y complejo. Múltiples agujeros, tres gatos y un pingüino que aparece dos veces. Las patatas están dispersas por todo el mapa.
- **Objetivo:** Salvar 5 de 8 ratones con al menos 4 patatas.
- **Objetos:** 2 camas elásticas, 2 dispensadores de kits, 1 afilador, 1 pelota, 2 micrófonos, 2 patatas extra.
- **Enseña:** Combinación de todas las mecánicas.
- **Fichero:** `assets/levels/nivel_03.png`

---

### 6. Modo Procedural

#### 6.1 Parámetros Configurables (ProceduralScene UI)

| Parámetro | Tipo | Rango | Descripción |
|---|---|---|---|
| `numRatones` | Entero | 2 – 15 | Número de ratones en el nivel |
| `numGatos` | Entero | 0 – 5 | Número de gatos |
| `numPatatas` | Entero | 1 – 10 | Número de patatas en el escenario |
| `porcentajeSuelo` | % | 30 – 80 | Densidad de terreno sólido |
| `numAgujeros` | Entero | 0 – 8 | Agujeros en el terreno base |
| `numPlataformas` | Entero | 0 – 6 | Plataformas flotantes adicionales |
| `intervaloRatones` | ms | 500 – 3000 | Tiempo entre salida de ratones |
| `umbralCaida` | tiles | 1 – 6 | Umbral de caída segura |
| `objetosDisponibles` | Por tipo | 0 – 5 | Cantidad de cada objeto colocable |

#### 6.2 Algoritmo de Generación (LevelGenerator.js)

```
1. Crear array de tiles 80×45 vacío.
2. Generar suelo base: fila 40 completa (o según porcentajeSuelo).
3. Introducir agujeros: eliminar segmentos aleatorios de la fila de suelo.
4. Añadir plataformas flotantes: bloques horizontales en filas aleatorias.
5. Añadir plataformas adicionales verticales (paredes cortas) opcionalmente.
6. Colocar zona de inicio (ratones): extremo izquierdo, fila de suelo.
7. Colocar madriguera: extremo derecho, fila de suelo.
8. Distribuir patatas: posiciones aleatorias sobre suelo existente.
9. Distribuir gatos: plataformas intermedias, no adyacentes a inicio ni madriguera.
10. Verificación mínima: existe al menos un camino posible (con objetos) desde inicio a madriguera.
    → Si no hay camino viable, regenerar o ajustar terreno.
11. Retornar objeto de datos de nivel (mismo formato que el parser de PNG).
```

---

### 7. Diseñar un Nivel en Paint

1. Crear imagen nueva de **80 × 45 píxeles** en Paint.
2. Usar zoom al máximo para editar píxel a píxel.
3. Activar la vista de cuadrícula si está disponible.
4. Pintar el fondo con el color de vacío (cualquier color no listado, o dejar en blanco).
5. Pintar el terreno (`#6B4226`) como base del nivel.
6. Pintar la zona de inicio (`#90EE90`) a la izquierda.
7. Pintar la madriguera (`#8B0000`) a la derecha.
8. Pintar posiciones de gatos (`#FF6600`) como píxeles individuales o grupos pequeños.
9. Pintar patatas (`#FFD700`) donde quieras que aparezcan.
10. Guardar como **PNG sin comprimir** (PNG-24 o PNG-8 con la paleta exacta).
11. Colocar el fichero en `assets/levels/` con nombre `nivel_XX.png`.
12. Registrar el nivel en `src/levels.js`.

> **Importante:** guardar siempre como PNG. JPEG introduce artefactos que distorsionan los colores y rompe el parser.
