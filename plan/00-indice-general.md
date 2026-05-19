# Indice general

## Objetivo

Construir un videojuego 2D lateral tipo Lemmings en Python con pygame, usando niveles definidos por imagen única, terreno modificable, IA determinista por agente y herramientas internas para generar placeholders y niveles procedurales de prueba.

## Alcance de la primera version

- Juego jugable completo a nivel de bucle principal.
- Seleccion de niveles manuales y procedurales.
- Ratones, gatos, pingüinos y todos los objetos descritos en ideas.
- HUD, pausa, derrota, victoria y cooldowns.
- Herramientas de datos para generar assets provisionales y mapas de prueba.
- Sin campaña persistente ni editor ingame.

## Tecnologia

- Lenguaje: Python 3.12.
- Entorno: miniconda.
- Libreria de juego: pygame.
- Empaquetado inicial: PyInstaller.
- Pruebas: pytest.
- Calidad: ruff.

## Documentos

1. [01-stack-y-estructura.md](./01-stack-y-estructura.md)
   Define stack, estructura de carpetas, dependencias y reglas de proyecto.
2. [02-formato-de-niveles.md](./02-formato-de-niveles.md)
   Define formato de imagen unica, colores, parser, validaciones y reglas de importacion.
3. [03-simulacion-y-sistemas.md](./03-simulacion-y-sistemas.md)
   Define loop, orden de actualizacion, terreno, entidades, colisiones y estados.
4. [04-reglas-de-juego.md](./04-reglas-de-juego.md)
   Define comportamiento exacto de ratones, gatos, pingüinos, objetos y condiciones de partida.
5. [05-plan-de-implementacion.md](./05-plan-de-implementacion.md)
   Desglosa el trabajo en fases ejecutables con entregables y dependencias.
6. [06-pruebas-y-validacion.md](./06-pruebas-y-validacion.md)
   Define pruebas automatizadas, pruebas manuales, overlays de debug y criterios de aceptacion.

## Orden de lectura recomendado

1. [02-formato-de-niveles.md](./02-formato-de-niveles.md)
2. [03-simulacion-y-sistemas.md](./03-simulacion-y-sistemas.md)
3. [04-reglas-de-juego.md](./04-reglas-de-juego.md)
4. [05-plan-de-implementacion.md](./05-plan-de-implementacion.md)
5. [06-pruebas-y-validacion.md](./06-pruebas-y-validacion.md)
6. [01-stack-y-estructura.md](./01-stack-y-estructura.md)

## Decisiones cerradas

- No usar HTML, CSS, JavaScript ni Node.
- Priorizar Python real y depuracion sencilla en VS Code.
- Simulacion en tiempo real con pausa opcional.
- Camara fija por nivel.
- Fisica simple, consistente y determinista.
- Niveles manuales definidos por una sola imagen sin capas.
- El significado del mapa lo determina el color exacto del pixel.
- Los objetos definidos por regiones se colocan en el centro de su componente conexa.
- Los niveles procedurales entran en el alcance inicial.
- El objetivo principal es salvar suficientes ratones con patatas.
