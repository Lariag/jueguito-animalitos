# Plan de implementacion

## Fase 1. Base del proyecto

Entregables:

- Entorno miniconda reproducible.
- Estructura de carpetas.
- Ventana pygame inicial.
- Configuracion central.
- Script de arranque.

Criterio de salida:

- Ejecutar el juego abre ventana, carga configuracion y cierra sin errores.

## Fase 2. Parser de nivel y validacion

Entregables:

- Cargador de PNG.
- Cargador de TOML.
- Tabla de colores centralizada.
- Deteccion de componentes conexas.
- Informe de errores de nivel.

Criterio de salida:

- Un nivel invalido falla con error concreto.
- Un nivel valido produce estado inicial consistente.

## Fase 3. Terreno y colisiones

Entregables:

- Matriz interna de solidos y superficies especiales.
- Colision discreta horizontal y vertical.
- Consulta de suelo, vacio y escalada.
- Excavacion vertical.

Criterio de salida:

- Un actor de prueba camina, cae, aterriza y excava de forma estable.

## Fase 4. Ratones

Entregables:

- Spawn secuencial.
- Estados base de movimiento.
- Caida con dano.
- Entrada en madriguera.
- Recogida de patatas.

Criterio de salida:

- Un nivel simple con un solo raton puede completarse de inicio a madriguera.

## Fase 5. Objetos principales

Entregables:

- Cama elastica.
- Dispensador de kit.
- Afilador.
- Pelota.
- Microfono.
- Patatas colocables si aplica.

Criterio de salida:

- Cada objeto funciona aislado en un nivel de prueba dedicado.

## Fase 6. Gatos

Entregables:

- Asociación a zona de patrulla.
- Idle y desplazamiento.
- Mordisco.
- Golpeo de pelota.
- Animacion de caída de cara placeholder.

Criterio de salida:

- Un gato puede molestar ratones sin abandonar su zona.

## Fase 7. Pingüinos

Entregables:

- Scheduler de aparicion.
- Entrada y salida.
- Captura y recolocacion segura.
- Desvio por chistes.

Criterio de salida:

- En una partida larga aparecen varias veces y no generan estados imposibles.

## Fase 8. UI y control

Entregables:

- HUD.
- Seleccion de objeto.
- Previsualizacion de colocacion.
- Pausa.
- Pantallas de victoria y derrota.

Criterio de salida:

- Se puede jugar sin usar logs de debug para saber el estado de la partida.

## Fase 9. Generador de placeholders

Entregables:

- Script de sprites provisionales.
- Recursos graficos minimos para todas las entidades y objetos.
- Sistema de nombres estable para assets generados.

Criterio de salida:

- El proyecto arranca sin necesitar assets dibujados a mano.

## Fase 10. Generador procedural de niveles

Entregables:

- Generacion de terreno base.
- Insercion de inicio y madriguera.
- Insercion de gatos, objetos y patatas.
- Export a PNG y TOML.
- Validacion posterior al generado.

Criterio de salida:

- El generador produce varios niveles jugables con distinta configuracion.

## Fase 11. Seleccion de niveles

Entregables:

- Lista de niveles manuales.
- Generacion bajo parametros.
- Lanzamiento de partida desde menu.

Criterio de salida:

- Se puede elegir un nivel manual o crear uno procedural desde UI simple.

## Fase 12. Endurecimiento

Entregables:

- Ajuste de parametros.
- Cobertura de pruebas ampliada.
- Correccion de edge cases.
- Empaquetado de prueba.

Criterio de salida:

- El juego puede ejecutarse de principio a fin sin bloqueos conocidos en una sesion de prueba completa.

## Dependencias criticas

- Fase 2 depende de Fase 1.
- Fase 3 depende de Fase 2.
- Fase 4 depende de Fase 3.
- Fase 5 depende de Fase 3 y alimenta Fases 6 y 7.
- Fases 6 y 7 dependen de Fase 4.
- Fase 8 depende de Fases 4 a 7.
- Fase 10 depende de Fase 2 y de reglas ya fijadas en Fases 4 a 7.
- Fase 12 depende de todas las anteriores.

## Orden de implementacion recomendado dentro del codigo

1. Parser y validador.
2. Terreno interno.
3. Actor de prueba generico.
4. Raton completo.
5. Cama elastica y excavacion.
6. Resto de objetos.
7. Gatos.
8. Pingüinos.
9. HUD y menu.
10. Generadores y empaquetado.
