# Stack y estructura

## Stack obligatorio

- Python 3.12.
- pygame 2.6 o superior.
- pytest para pruebas.
- ruff para lint.
- numpy opcional pero recomendado para operaciones de imagen y matrices de terreno.
- PyInstaller para binarios de prueba.

## Motivo de la eleccion

- pygame permite leer y modificar pixeles con control total.
- El formato de nivel depende de imagen unica y colores exactos.
- La simulacion es 2D, no requiere motor 3D ni editor externo.
- La depuracion debe ser directa desde VS Code y terminal.
- La fisica buscada es reglada, no realista.

## Entorno miniconda

Nombre del entorno: `jueguito-onlain`

Paquetes minimos:

- python=3.12
- pygame
- pytest
- ruff
- pyinstaller
- numpy

## Estructura de carpetas

```text
plan/
src/
  main.py
  game/
    config.py
    simulation.py
    terrain.py
    level_loader.py
    level_validation.py
    states.py
    camera.py
    ui.py
    events.py
    audio.py
    procedural/
      level_generator.py
      placeholder_generator.py
    entities/
      base.py
      mouse.py
      cat.py
      penguin.py
    objects/
      base.py
      trampoline.py
      climb_dispenser.py
      nail_sharpener.py
      ball.py
      microphone.py
      chips.py
levels/
assets/
  generated/
tests/
```

## Responsabilidad por modulo

- `config.py`: constantes de simulacion, paleta de colores del parser y parametros por defecto.
- `level_loader.py`: lectura de imagen, deteccion de regiones y construccion del estado inicial.
- `level_validation.py`: errores de formato y validaciones previas a cargar.
- `terrain.py`: representacion interna del terreno modificable y consultas de colision.
- `simulation.py`: orden fijo de update y resolucion de interacciones.
- `states.py`: enumeraciones de estados de entidades y partida.
- `ui.py`: HUD, seleccion de objeto, cooldowns, pausa y pantallas simples.
- `procedural/level_generator.py`: generacion de mapas validos de prueba.
- `procedural/placeholder_generator.py`: generacion de sprites y recursos provisionales.

## Reglas de implementacion

- Todo comportamiento jugable debe depender de parametros configurables.
- No codificar cantidades maximas de ratones, gatos o pingüinos dentro de la logica.
- El juego debe usar `fixed timestep`.
- La fuente de verdad del nivel cargado es la imagen de entrada mas un bloque de metadatos opcional por nivel.
- Las pruebas deben cubrir parser, colisiones, fisica discreta y reglas de victoria.
