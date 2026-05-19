# Formato de niveles

## Archivos por nivel

Cada nivel usa exactamente estos archivos:

- `nivel_x.png`: imagen unica que define terreno, zonas y semillas de entidades/objetos.
- `nivel_x.toml`: metadatos del nivel. Contiene nombre, objetivos, inventario inicial, tasa de salida de ratones y parametros locales.

La imagen es obligatoria. El archivo `.toml` tambien es obligatorio para evitar valores implicitos.

## Resolucion base del mapa

- 1 pixel del PNG = 1 celda logica del nivel.
- Tamano inicial recomendado para niveles manuales: 320x180.
- Escalado visual recomendado: x4.
- La camara no hace scroll. Todo el mapa debe caber dentro de la resolucion visible escalada.

## Regla general de lectura

- El parser lee la imagen sin compresion con perdida.
- El color del pixel debe coincidir exactamente con la tabla RGB.
- Un pixel de color desconocido invalida el nivel.
- Los objetos basados en region se detectan por componentes conexas de 4 vecinos.
- El punto de colocacion de una region es el centro geometrico redondeado hacia abajo.
- Las regiones de un mismo color separadas fisicamente son instancias distintas.

## Tabla exacta de colores

### Fondo y terreno

- Vacio: `RGB(0, 0, 0)`
- Terreno excavable: `RGB(255, 255, 255)`
- Pared de fondo escalable con kit: `RGB(160, 160, 160)`
- Zona fuera de mapa visual decorativa: no permitida en la imagen de logica

### Zonas del escenario

- Zona de inicio de ratones: `RGB(0, 255, 0)`
- Madriguera: `RGB(0, 128, 0)`
- Volumen de rescate final dentro de madriguera: coincide con la region madriguera
- Zona de patrulla de gato: `RGB(255, 128, 128)`

### Semillas de entidades del escenario

- Spawn de gato bebe: `RGB(255, 0, 0)`
- Spawn de pingüino fijo deshabilitado: no existe; los pingüinos spawnean por sistema y no por mapa
- Spawn de pelota inicial: `RGB(255, 128, 0)`
- Spawn de patatas iniciales: `RGB(255, 255, 0)`

### Objetos colocables preinstalados en el mapa

- Cama elastica: `RGB(0, 255, 255)`
- Dispensador de kit de escalada: `RGB(0, 128, 255)`
- Afilador de uñas: `RGB(128, 64, 0)`
- Microfono con taburete: `RGB(255, 0, 255)`

### Reservas futuras

- `RGB(128, 0, 255)` a `RGB(128, 255, 255)` quedan reservados y no deben usarse.

## Regla de solape semantico

La imagen solo admite un significado por pixel. No hay capas. Si un area necesita representar dos cosas, se resuelve con region separada o con metadato en el `.toml`.

## Reglas por tipo de marcador

### Terreno excavable

- Bloquea movimiento.
- Puede eliminarse por excavacion.
- Soporta objetos que requieren suelo.

### Pared de fondo escalable

- No bloquea movimiento horizontal por si sola.
- Sirve como superficie escalable solo al consumir un kit de escalada.
- No puede excavarse.

### Zona de inicio

- Debe existir exactamente una region conexa.
- Su centro marca el punto de salida.
- La region completa define el volumen seguro inicial.

### Madriguera

- Debe existir exactamente una region conexa.
- La entrada valida es cualquier celda adyacente accesible a la region.
- Un raton dentro de la region se considera rescatado y se elimina de la simulacion activa.

### Zona de patrulla de gato

- Puede haber una o varias regiones.
- Cada gato bebe debe quedar asociado a la region de patrulla mas cercana.
- Si no existe zona de patrulla, el nivel es invalido si contiene gatos.

### Spawns puntuales

- Spawn de gato, pelota o patatas se interpreta como una region conexa.
- Si la region tiene mas de un pixel, cuenta como una sola instancia en su centro.

### Objetos preinstalados

- Cada region conexa define una instancia ya colocada al inicio.
- La validacion de superficie se aplica igual que si el jugador la hubiera colocado.
- Si el objeto no cabe o no cumple su regla de colocacion, el nivel es invalido.

## Restricciones de validacion obligatoria

- Debe existir exactamente una zona de inicio.
- Debe existir exactamente una madriguera.
- Debe existir al menos una ruta potencial entre inicio y madriguera tras usar herramientas del nivel. No hace falta validar solucion perfecta, solo ausencia de aislamiento absoluto.
- Ningun spawn ni objeto puede quedar fuera del mapa.
- Ningun spawn puede quedar dentro de terreno excavable.
- Las patatas deben existir al menos una vez si el objetivo exige rescate con patatas.
- Los gatos deben tener zona de patrulla.
- El microfono no puede empezar solapado con la madriguera.

## Archivo TOML obligatorio

Campos minimos:

```toml
id = "nivel_001"
name = "Dormitorio con agujeros"
width = 320
height = 180
mouse_total = 20
mouse_spawn_interval_ms = 1500
rescue_target = 15
chips_required = true
penguin_enabled = true
penguin_spawn_min_ms = 15000
penguin_spawn_max_ms = 30000

[inventory]
trampoline = 3
climb_dispenser = 2
nail_sharpener = 2
ball = 1
microphone = 1
chips = 1
```

## Reglas del TOML

- `width` y `height` deben coincidir con el PNG.
- `mouse_total` debe ser mayor que cero.
- `rescue_target` debe ser mayor que cero y menor o igual que `mouse_total`.
- `penguin_spawn_min_ms` debe ser menor o igual que `penguin_spawn_max_ms`.
- Las claves de inventario deben existir siempre, aunque su valor sea cero.

## Representacion interna recomendada

- Cargar el PNG a una matriz de celdas.
- Separar tres capas internas derivadas: solidos, superficies especiales y marcadores de instancias.
- Destruir terreno modificando la capa de solidos, nunca el PNG original en disco.
