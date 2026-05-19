# Simulacion y sistemas

## Bucle principal

Orden fijo por frame:

1. Leer input.
2. Aplicar pausa o cambio de velocidad.
3. Procesar colocacion de objetos del jugador.
4. Actualizar temporizadores globales.
5. Generar nuevos ratones si corresponde.
6. Actualizar intenciones de IA de gatos.
7. Actualizar intenciones de IA de pingüinos.
8. Actualizar estado de ratones.
9. Resolver movimiento y colisiones.
10. Resolver interacciones con objetos y escenario.
11. Aplicar excavacion y cambios de terreno.
12. Evaluar rescate, derrota y victoria.
13. Renderizar.

## Timestep

- Timestep fijo: 1/60 s.
- Si un frame real tarda mas, acumular tiempo y ejecutar varios pasos logicos hasta un maximo por frame.
- No basar reglas jugables en delta variable.

## Modelo interno del terreno

Capas internas:

- `solid`: bool por celda. Solo terreno excavable.
- `climbable_backwall`: bool por celda. Pared de fondo escalable con kit.
- `static_regions`: mascaras para madriguera, inicio y patrol de gatos.

Consultas minimas:

- `is_solid(x, y)`
- `is_empty(x, y)`
- `can_stand(x, y, width)`
- `find_floor_below(x, y, max_distance)`
- `find_climb_target(x, y, direction, max_scan)`
- `dig_vertical(x, y)`
- `slope_direction(x, y)` para pelota

## Entidades activas

- Raton
- Gato
- Pingüino
- Pelota
- Objeto colocado con update propio si aplica

Campos minimos por entidad:

- `id`
- `type`
- `position`
- `velocity`
- `facing`
- `state`
- `alive`
- `carried_item`
- `timers`

## Estados de raton

- `spawning`
- `walking`
- `falling`
- `bouncing`
- `climbing`
- `digging`
- `telling_joke`
- `crying`
- `carrying_chips`
- `rescued`
- `kidnapped`

## Estados de gato

- `idle`
- `walking`
- `jump_attempt`
- `faceplant`
- `biting`
- `throwing_ball`
- `carried_by_penguin`

## Estados de pingüino

- `inactive`
- `entering`
- `targeting`
- `grabbing`
- `carrying`
- `listening_joke`
- `leaving`

## Resolucion de movimiento

- Movimiento horizontal primero.
- Movimiento vertical despues.
- Colisiones discretas por barrido en celdas.
- Si una entidad queda bloqueada horizontalmente, evalua cambio de direccion o cambio de estado segun su tipo.
- La caida acumula altura recorrida para calcular dano o rebote.

## Regla de determinismo

- No usar fisica continua ni motores externos.
- Toda decision aleatoria debe usar semilla de nivel o semilla de partida reproducible.
- Las elecciones aleatorias de direccion o timing deben quedar registradas en el estado si afectan replay futuro.

## Sistema de eventos

Eventos minimos:

- `mouse_spawned`
- `mouse_bitten`
- `mouse_started_crying`
- `mouse_picked_chips`
- `mouse_rescued`
- `penguin_spawned`
- `penguin_grabbed_entity`
- `terrain_modified`
- `object_placed`
- `object_removed`
- `cooldown_started`

## UI y control

- Barra de objetos restante.
- Indicador de cooldown por objeto reutilizable.
- Contador de ratones totales, rescatados y rescatados con patatas.
- Objetivo del nivel visible.
- Boton o tecla de pausa.
- Previsualizacion de colocacion valida o invalida con color.

## Audio

- El audio no bloquea la logica.
- Si falta un recurso de audio, el juego sigue funcionando.
- Los placeholders de sonido se generan o se sustituyen por silencio controlado.
