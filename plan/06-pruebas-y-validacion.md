# Pruebas y validacion

## Pruebas automatizadas obligatorias

### Parser y datos

- Rechaza color desconocido.
- Rechaza ausencia de inicio.
- Rechaza ausencia de madriguera.
- Rechaza gato sin zona de patrulla.
- Agrupa correctamente componentes conexas de objetos.
- Calcula correctamente el centro de una region.
- Detecta mismatch entre PNG y TOML.

### Terreno

- `is_solid` responde correctamente.
- `dig_vertical` elimina solo columnas excavables.
- La pared escalable no se destruye.
- La madriguera no se considera suelo solido.

### Ratones

- Spawn respetando intervalo.
- Giro ante obstaculo.
- Entrada en caida al pisar vacio.
- Dano al superar umbral.
- Recogida de patatas.
- Rescate con y sin patatas segun configuracion.

### Objetos

- Rebote de cama elastica conserva altura aproximada.
- Kit de escalada se consume en la siguiente oportunidad valida.
- Afilador se consume al activarse.
- Pelota cambia direccion del raton al impactar en movimiento.
- Pelota entra en cooldown al salir del mapa.
- Microfono bloquea al raton y luego inicia cooldown.

### Gatos

- No salen de su zona de patrulla.
- Muerden ratones en rango.
- Golpean pelota cuando aplica.

### Pingüinos

- Respetan ventana temporal de aparicion.
- Seleccionan objetivo capturable mas cercano.
- Se desvien hacia chistes cuando aplica.
- Sueltan objetivo en celda segura.

### Victoria y derrota

- Victoria al alcanzar objetivo.
- Derrota cuando el objetivo ya es matematicamente imposible.

## Pruebas manuales obligatorias

- Nivel minimo: inicio, suelo, patatas, madriguera.
- Nivel de rebotes con varias camas elasticas.
- Nivel de excavacion profunda.
- Nivel con gatos y pelota.
- Nivel con pingüinos y microfono.
- Nivel procedural de baja densidad.
- Nivel procedural de alta densidad.

## Overlays de debug

- Mostrar celdas solidas.
- Mostrar zonas de patrulla de gatos.
- Mostrar region de madriguera.
- Mostrar hitboxes simplificadas.
- Mostrar estado actual sobre cada entidad.
- Mostrar destino actual de cada pingüino.
- Mostrar altura de caida acumulada del raton seleccionado.

## Criterios de aceptacion tecnica

- El juego no depende de assets finales para arrancar.
- Un nivel invalido falla con mensaje util y concreto.
- Las reglas jugables no dependen del framerate.
- Las partidas con la misma semilla producen la misma secuencia de eventos.
- El parser de niveles y las mecanicas criticas tienen pruebas automatizadas.
- Los niveles procedurales exportados son reimportables sin transformaciones manuales.

## Criterios de aceptacion de jugabilidad

- El jugador entiende desde HUD cuantos ratones necesita salvar.
- El jugador entiende cuantos objetos le quedan y cuales estan en cooldown.
- Las interacciones principales producen resultados repetibles.
- Un fallo del jugador se distingue de un fallo del sistema.
