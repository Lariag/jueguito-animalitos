# Mecánicas Detalladas
## JueguitoOnlain

---

### 1. Sistema de Física y Movimiento

El juego usa **Phaser 3 Arcade Physics** con gravedad global hacia abajo.  
El terreno es un **Tilemap dinámico** (tiles de 16×16 px) con colliders estáticos.  
La destrucción de tiles (excavación) se realiza eliminando el tile del layer y actualizando la capa de colisiones en tiempo real.

#### Reglas generales
- Todo objeto con cuerpo físico cae si no hay suelo bajo él.
- Los ratones y gatos caminan horizontalmente mientras haya suelo bajo sus pies.
- Al llegar al borde de una plataforma: el ratón cae (o escala si tiene kit), el gato se detiene y da media vuelta.
- La **pared de fondo** (decorativa, siempre presente) es siempre escalable con kit de escalada, aunque no tenga tiles de terreno delante.

---

### 2. Terreno

El terreno es el conjunto de tiles del tilemap. Sus propiedades:

- **Sólido:** colisionable, sobre él caminan entidades.
- **Excavable:** cualquier tile puede eliminarse si un ratón excava.
- **No regenerable:** los agujeros creados son permanentes durante la partida.
- **Zona de inicio y Madriguera** son tiles especiales: colisionables pero con marcador de trigger.

---

### 3. Objetos Colocables — Reglas Detalladas

#### 3.1 Cama Elástica
**Colocación:** Solo sobre suelo sólido (el tile inmediatamente debajo debe ser terreno o trigger de suelo).  
**Efecto:**
- Cualquier entidad o objeto que aterrice sobre ella rebota hacia arriba a la **misma altura** desde la que cayó, manteniendo la velocidad horizontal.
- Si la entidad aterriza con velocidad horizontal = 0, el primer rebote se realiza igualmente; al volver a caer, la entidad se baja de la cama y camina en una dirección aleatoria.
- Los objetos físicos (pelotas, etc.) **nunca dejan de botar** sobre la cama; solo se detienen si algo los detiene horizontalmente.
- La cama es permanente; no se destruye.

#### 3.2 Dispensador de Kits de Escalada
**Colocación:** Solo sobre suelo sólido.  
**Efecto:**
- El primer ratón que lo toca recibe un kit de escalada (bandera visual sobre la cabeza).
- El dispensador puede dar kits a múltiples ratones (uno por contacto). Si el nivel define una cantidad limitada, el dispensador desaparece al agotarse.
- **Kit de escalada — comportamiento:**
  - Cuando el ratón llega al borde de una plataforma (o a la pared de fondo), en lugar de caer, comienza a escalar verticalmente en la dirección que llevaba.
  - Escala hasta encontrar suelo en esa dirección o hasta llegar al techo.
  - El kit se consume al usarse (el ratón vuelve a su estado sin kit).

#### 3.3 Afilador de Uñas
**Colocación:** Solo sobre suelo sólido.  
**Efecto:**
- El primer ratón que lo toca queda en modo `digging`.
- Al llegar al siguiente tile de terreno (caminando), el ratón comienza a excavar: elimina tiles verticalmente hacia abajo, columna a columna, hasta que no hay más tiles en esa columna o llega a un límite de profundidad.
- La excavación avanza tile a tile con una pequeña animación.
- El ratón cae por el agujero al terminarlo y continúa en la dirección que llevaba.
- El afilador solo activa a un ratón; luego permanece en el escenario pero ya no tiene efecto.

#### 3.4 Pelota
**Colocación:** En cualquier posición del escenario; al colocarla cae por gravedad.  
**Efectos:**
- Rueda cuesta abajo siguiendo la pendiente del terreno (o la inclinación de las superficies).
- Si hay un gato dentro de un radio de **4 tiles**, el gato la golpea y la lanza en la dirección opuesta al ratón más cercano.
- Si la pelota golpea a un ratón en movimiento, **invierte su dirección horizontal**.
- Si la pelota está quieta y un ratón entra en contacto, el ratón puede "roerla": la pelota desaparece tras 2 s de contacto y el ratón sigue su camino (atravesándola).
- Si la pelota cae al vacío (fuera del mapa), entra en **cooldown de 15 s** y puede volver a colocarse.

#### 3.5 Micrófono + Taburete
**Colocación:** Solo sobre suelo sólido. Se colocan juntos como una sola pieza.  
**Efectos:**
- El primer ratón que entra en contacto se sube al taburete y empieza a contar un chiste (estado `joking`, duración 5 s).
- Durante el chiste: cualquier pingüino en pantalla o a punto de aparecer cancela su objetivo actual y vuela hacia el ratón chistoso para escuchar.
- Los pingüinos que escuchan quedan en estado `listening` hasta que el chiste termina, luego se van por donde vinieron sin molestar.
- Al terminar el chiste, el micrófono+taburete se **clausura**: no puede ser usado de nuevo hasta que pase el cooldown (20 s). Visualmente se "cierra" o desaparece.
- Tras el cooldown, puede volver a colocarse.
- Solo un ratón puede usarlo por cada despliegue.

#### 3.6 Patatas Fritas (objeto colocable extra)
**Colocación:** En cualquier posición sobre suelo o plataforma.  
**Efectos:**
- Igual que las patatas del escenario: el primer ratón que la toca se la carga a la espalda.
- Útil cuando el nivel tiene pocas patatas de escenario o el jugador quiere redirigir a los ratones.

---

### 4. Interacciones Cruzadas (Matriz de Interacciones)

| Actor | Objeto/Entidad | Resultado |
|---|---|---|
| Ratón | Borde plataforma (sin kit) | Cae |
| Ratón | Borde plataforma (con kit) | Escala pared |
| Ratón | Gato (dentro de radio) | Ratón → `crying` |
| Ratón | Pingüino | Ratón transportado a zona aleatoria |
| Ratón | Cama elástica | Rebote con misma energía |
| Ratón | Dispensador | Recibe kit de escalada |
| Ratón | Afilador | Ratón → `digging` |
| Ratón | Pelota en movimiento | Inversión de dirección del ratón |
| Ratón | Pelota quieta | Ratón roe la pelota (2 s) → pelota desaparece |
| Ratón | Micrófono (libre) | Ratón → `joking` 5 s |
| Ratón | Patata fritas | Ratón → `carrying` |
| Ratón | Madriguera | Ratón → `rescued` |
| Ratón caída alta | Suelo | Ratón → `crying` |
| Gato | Pelota (radio 4 tiles) | Gato lanza la pelota |
| Gato | Pingüino | Gato transportado a zona aleatoria |
| Pingüino | Ratón contando chiste | Pingüino → `listening` |
| Pelota | Vacío | Pelota desaparece + cooldown 15 s |
| Ratón `crying` | Patata que llevaba | Suelta la patata en el suelo |

---

### 5. Sistema de Cooldown

Los objetos con cooldown muestran un **indicador de tiempo** en la paleta del HUD cuando están en cooldown. El botón de la paleta aparece desactivado (grisáceo) y muestra un contador regresivo en segundos.

Al terminar el cooldown, el objeto vuelve a estar disponible para colocarse (la cantidad no se reduce al recuperarlo; el cooldown es solo un tiempo de espera).

---

### 6. Reglas de Colocación de Objetos

El jugador selecciona un objeto de la paleta HUD y hace clic en el escenario. Las reglas de colocación válida son:

| Objeto | Condición válida |
|---|---|
| Cama elástica | Tile inmediatamente debajo = terreno sólido. No encima de otro objeto. |
| Dispensador kits | Tile inmediatamente debajo = terreno sólido. No encima de otro objeto. |
| Afilador de uñas | Tile inmediatamente debajo = terreno sólido. No encima de otro objeto. |
| Pelota | Cualquier posición libre (sin terreno en ese punto exacto). |
| Micrófono+taburete | Tile inmediatamente debajo = terreno sólido. No encima de otro objeto. |
| Patatas fritas | Sobre terreno sólido o en el aire (caen por gravedad hasta suelo). |

Si la colocación no es válida, se muestra un indicador visual de error (color rojo semi-transparente) y no se coloca el objeto.

---

### 7. Sistema de IA de Entidades

#### 7.1 Ratón — Máquina de Estados

```
idle ──► walking ──► [edge detected]
                         ├─ sin kit ──► falling ──► [alta] ──► crying
                         │                       └─ [baja] ──► walking
                         └─ con kit ──► climbing ──► walking
         walking ──► [afilador] ──► digging ──► falling ──► walking
         walking ──► [patata] ──► carrying (continúa caminando)
         carrying ──► [madriguera] ──► rescued
         walking ──► [micrófono] ──► joking ──► walking
         walking/carrying ──► [gato cerca] ──► crying
         walking/carrying ──► [pingüino] ──► transported ──► walking
```

#### 7.2 Gato — Máquina de Estados

```
sitting ──(timer)──► walking (dentro de zona)
walking ──(20% prob)──► jumping ──► stunned ──► sitting
walking ──(borde zona)──► sitting / dar media vuelta
sitting/walking ──(ratón cerca)──► biting ──► sitting
sitting/walking ──(pelota cerca)──► empuja pelota ──► sitting
sitting/walking ──(pingüino)──► transported
```

#### 7.3 Pingüino — Máquina de Estados

```
offscreen ──(timer 15-30s)──► flying_in
flying_in ──► [chiste en curso] ──► listening ──► flying_out ──► offscreen
flying_in ──► [no hay chiste] ──► grabbing ──► transporting ──► releasing ──► flying_out ──► offscreen
```

---

### 8. Escenario y Física del Entorno

- La **pared izquierda y derecha** del nivel son límites invisibles: los ratones rebotan (cambian de dirección).
- El **techo** es un límite invisible: las entidades no pueden salir por arriba.
- El **suelo del mapa** (tile row más baja): si una entidad cae más allá, desaparece (se considera caída al vacío). Para ratones → `crying`; para objetos → cooldown o destrucción.
- La **pared de fondo** (decorativa) ocupa toda la altura del nivel y siempre tiene collider escalable (el kit de escalada funciona en ella aunque no haya terreno).
