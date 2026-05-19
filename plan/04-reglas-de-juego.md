# Reglas de juego

## Objetivo principal

Salvar al menos `rescue_target` ratones dentro de la madriguera.

## Regla de patatas

- Si `chips_required = true`, un raton solo cuenta para el objetivo si entra en madriguera cargando patatas.
- Un raton sin patatas puede entrar igualmente, pero no suma a `rescued_with_chips`.

## Ratones bebe

### Spawn

- Salen uno a uno desde la zona de inicio.
- El intervalo exacto lo define `mouse_spawn_interval_ms`.
- Un raton nuevo no puede aparecer si el volumen de salida esta ocupado.

### Movimiento base

- Caminan en horizontal hasta encontrar vacio, obstaculo o evento.
- Si encuentran pared solida delante, giran.
- Si pisan vacio, entran en `falling`.

### Caida y dano

- Se acumulan celdas caidas desde el ultimo contacto estable con suelo.
- Umbral inicial de dano: 12 celdas.
- Si la caida supera el umbral y no hubo cama elastica, el raton pasa a `crying`.
- Un raton llorando no vuelve a actuar.

### Patatas

- Al tocar una instancia de patatas, la recoge si no lleva ya otra carga.
- La instancia desaparece del mapa.
- El sprite del raton debe reflejar carga en la espalda.

### Kit de escalada

- Al tocar un dispensador, el raton obtiene un uso de kit.
- El kit no se consume al recogerlo. Se consume en la siguiente caida valida en presencia de pared escalable.
- Si no existe objetivo de escalada dentro del rango, sigue cayendo.

### Afilador de uñas

- Al tocarlo, entra en `digging`.
- Excava verticalmente bajo sus pies hasta que deja de haber terreno excavable.
- Durante excavacion no avanza lateralmente.
- Al terminar, entra en `falling`.

### Microfono

- Al usarlo, entra en `telling_joke` durante 3000 ms.
- Durante ese tiempo queda quieto.
- El microfono se desmonta al finalizar y entra en cooldown.

## Gatos bebe

### Presencia general

- Permanecen dentro de su zona de patrulla asociada.
- Alternan `idle` y pequeños desplazamientos.
- Ocasionalmente hacen un intento de salto corto y pueden caer de cara.

### Mordisco

- Si un raton entra en rango de mordisco frontal, el gato ejecuta `biting`.
- El raton mordido pasa inmediatamente a `crying`.
- El gato no elimina al raton del mapa.

### Pelota

- Si una pelota esta cerca y el gato no tiene raton en rango inmediato, puede golpearla.
- El golpe asigna velocidad horizontal alta en la direccion del objetivo elegido.

## Pingüinos

### Aparicion

- Se activan si `penguin_enabled = true`.
- Cada aparicion usa un tiempo aleatorio entre `penguin_spawn_min_ms` y `penguin_spawn_max_ms`.
- Entran desde un borde superior o lateral definido proceduralmente fuera del area jugable.

### Seleccion de objetivo

- Objetivo por defecto: entidad capturable mas cercana entre ratones y gatos.
- Prioridad secundaria: distancia euclidea menor.
- No capturan entidades ya rescatadas, llorando o actualmente rebotando en cama elastica.

### Chistes

- Si existe un raton en `telling_joke`, el pingüino cambia a `listening_joke` si esta dentro de su radio de interes.
- Mientras escucha, no captura a nadie.
- Tras terminar el chiste, recalcula objetivo y puede retirarse o capturar segun temporizador restante.

### Secuestro

- La entidad capturada entra en `kidnapped` o `carried_by_penguin`.
- Se transporta a una posicion segura aleatoria del mapa que no este dentro de suelo ni madriguera.
- Tras soltarla, el pingüino abandona la escena.

## Objetos colocables

### Reglas generales

- Todo objeto colocado consume una unidad de inventario si no esta en cooldown reutilizable.
- Si el objeto es reutilizable y desaparece o cae al infinito, inicia cooldown y luego devuelve una unidad al inventario disponible.
- La colocacion invalida no consume inventario.

### Cama elastica

- Solo puede colocarse sobre suelo estable.
- Al impactar una entidad descendente, invierte velocidad vertical para alcanzar aproximadamente la misma altura de la caida previa.
- Mantiene velocidad horizontal.
- Si el raton queda rebotando sin velocidad horizontal, tras el primer rebote aterriza, abandona la cama y elige direccion aleatoria.

### Dispensador de kit de escalada

- Solo puede colocarse sobre suelo estable.
- Cada raton que lo toca recibe un kit pendiente.
- El dispensador no se consume por uso.

### Afilador de uñas

- Solo puede colocarse sobre suelo estable.
- Se consume al ser activado por un raton.
- Tras activarse deja de existir en el mapa.

### Pelota

- Puede colocarse en cualquier celda vacia.
- Si no tiene soporte, cae.
- Si toca pendiente definida por el terreno discreto, rueda cuesta abajo.
- Si golpea a un raton en movimiento, invierte la direccion del raton.
- Si esta quieta, un raton puede atravesarla roendola visualmente sin cambiar su estado.
- Si cae fuera del mapa, entra en cooldown reutilizable.

### Microfono con taburete

- Solo puede colocarse sobre suelo estable con altura libre suficiente.
- Cuando un raton lo usa, queda bloqueado durante la narracion del chiste.
- Al terminar, el objeto se desmonta e inicia cooldown.

### Patatas

- Puede existir como recurso inicial en mapa o como objeto colocable de inventario, segun configuracion del nivel.
- Una instancia solo puede ser cargada por un raton.

## Victoria y derrota

### Victoria

- Se alcanza cuando `rescued_with_chips >= rescue_target` si `chips_required = true`.
- Se alcanza cuando `rescued_total >= rescue_target` si `chips_required = false`.

### Derrota

- Ocurre cuando ya no es posible alcanzar `rescue_target` con los ratones restantes por salir y los ya activos.
- Ocurre tambien si todos los ratones han sido procesados y no se alcanzo el objetivo.
