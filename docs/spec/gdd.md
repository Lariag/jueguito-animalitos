# Documento de Diseño del Juego (GDD)
## JueguitoOnlain

---

### 1. Concepto General

**Género:** Puzzle/estrategia 2D lateral, estilo Lemmings.  
**Plataforma:** Navegador web (local, abriendo `index.html`).  
**Motor:** Phaser.js 3 (CDN, sin Node.js).  
**Resolución:** 1280 × 720 píxeles.  
**Idioma:** Español.

El jugador debe guiar a un grupo de ratones bebé desde su zona de siesta hasta su madriguera, llevando consigo patatas fritas de queso de rulo de cabra y cebolla caramelizada. Para ello dispondrá de una colección de objetos colocables en el escenario que ayudarán (o complicarán) el camino de los ratones, quienes se mueven de forma autónoma y solo responden a los objetos con los que interactúan.

---

### 2. Personajes

#### 2.1 Ratones Bebé
Los protagonistas. Se mueven de forma autónoma de izquierda a derecha (o derecha a izquierda si rebotan) y responden al entorno según sus estados internos.

**Comportamientos:**
- Caminan continuamente en una dirección hasta que algo los detiene o desvía.
- Si llegan al borde de una plataforma sin kit de escalada, caen.
  - Si la caída es menor que el **umbral seguro** (configurable por nivel, por defecto 3 tiles), siguen caminando al aterrizar.
  - Si la caída supera el umbral, se hacen daño y se quedan llorando indefinidamente (estado `crying`). No son rescatables.
- Si tocan una patata de chips, se la cargan a la espalda (estado `carrying`). Llevar la patata no altera su velocidad.
- Si un gato les muerde, se quedan llorando indefinidamente.
- Si tienen un kit de escalada y llegan al borde de una plataforma, escalan la pared hasta el suelo más próximo en su dirección de marcha, consumiendo el kit.
- Si tienen el afilador de uñas activo, al llegar a un punto de terreno excavan un agujero vertical hasta agotar el suelo en esa columna.
- Si están junto al micrófono+taburete, cuentan chistes (estado `joking`).
- Si un pingüino los coge, son transportados a otra zona del nivel.

**Estados posibles:**
| Estado | Descripción |
|---|---|
| `idle` | Esperando (al arrancar el nivel, brevemente) |
| `walking` | Caminando en una dirección |
| `carrying` | Caminando con patata a la espalda |
| `climbing` | Escalando pared con kit de escalada |
| `digging` | Excavando verticalmente |
| `joking` | Contando un chiste (estático, animado) |
| `crying` | Llorar indefinidamente (fuera de juego, no rescatable) |
| `rescued` | Ha entrado en la madriguera (fuera de juego, contabilizado) |

#### 2.2 Gatos Bebé
Enemigos estáticos de zona. No persiguen a los ratones; simplemente ocupan su área y reaccionan si un ratón se acerca.

**Comportamientos:**
- Permanecen sentados la mayor parte del tiempo en su zona.
- Periódicamente (intervalo aleatorio 3-8 s) se levantan, dan unos pasos lentos dentro de su zona y vuelven a sentarse.
- Ocasionalmente (probabilidad 20%) al caminar, intentan saltar y se caen de cara (animación cómica), quedándose aturdidos 1-2 s.
- Si un ratón entra en su radio de detección (~2 tiles), lo muerden: el ratón pasa a estado `crying`.
- A veces tiran objetos cercanos (pelotas, dispensadores) dándoles un pequeño impulso.
- Producen maulliditos de bebé de forma aleatoria.
- **No** persiguen activamente a los ratones; su peligro es la proximidad.

**Estados posibles:**
| Estado | Descripción |
|---|---|
| `sitting` | En reposo |
| `walking` | Dando pasitos dentro de su zona |
| `jumping` | Intentando saltar (y cayendo de cara) |
| `stunned` | Aturdido tras caída de cara |
| `biting` | Mordiendo a un ratón cercano |

#### 2.3 Pingüinos con Jetpack
Perturbadores neutrales. Odian a todos por igual.

**Comportamientos:**
- No están en el escenario al inicio; aparecen volando desde fuera de pantalla.
- Aparecen en intervalos aleatorios de **15 a 30 segundos**.
- Al aparecer, identifican la entidad más cercana (ratón o gato) y vuelan hacia ella.
- **Excepción:** Si hay un ratón contando chistes, el pingüino va a escucharlo en vez de molestar a nadie (estado `listening`). Se queda quieto hasta que el chiste termina, luego se va.
- Si alcanzan a su objetivo (ratón o gato), los agarran y los transportan volando a otra parte aleatoria del nivel, luego se van.
- Algunos pingüinos son punkies (variante visual, mismo comportamiento).
- Llevan jetpack y gafas de sol siempre.

**Estados posibles:**
| Estado | Descripción |
|---|---|
| `offscreen` | Fuera de pantalla, esperando su turno |
| `flying_in` | Volando hacia el objetivo |
| `grabbing` | Agarrando a la entidad objetivo |
| `transporting` | Llevando la entidad a otra zona |
| `releasing` | Soltando la entidad |
| `flying_out` | Saliendo de pantalla |
| `listening` | Escuchando un chiste, quieto |

---

### 3. Objetos del Escenario (no colocables por el jugador)

#### 3.1 Zona de Inicio (Siesta)
Área donde aparecen los ratones al comienzo del nivel. Los ratones "despiertan" aquí de uno en uno con un pequeño intervalo (configurable por nivel).

#### 3.2 Madriguera
La meta. Los ratones que entren quedan rescatados. Si entran sin patata, la madre se pone triste (cuenta como "rescatado sin patata", que puede determinar si el nivel se supera o no según las condiciones de victoria del nivel).

#### 3.3 Patatas Fritas de Queso de Rulo de Cabra y Cebolla Caramelizada
Objetos recogibles del escenario. Un ratón que las toca las carga automáticamente. Solo puede llevar una. Si el ratón pasa a estado `crying`, suelta la patata en el suelo.

---

### 4. Objetos Colocables por el Jugador

El jugador empieza cada nivel con una cantidad fija de cada objeto (definida por el nivel). Los objetos se seleccionan en la paleta del HUD y se colocan haciendo clic en el escenario.

Los objetos que "desaparecen" (micrófono clausurado, pelota caída al vacío) se pueden volver a colocar tras un **cooldown** (configurable, por defecto 15 s).

Ver `mecanicas.md` para las reglas detalladas de cada objeto.

| Objeto | Cooldown | Regla de colocación |
|---|---|---|
| Cama elástica | No (permanente) | Solo sobre suelo sólido |
| Dispensador de kits de escalada | No (permanente) | Solo sobre suelo sólido |
| Afilador de uñas | No (permanente) | Solo sobre suelo sólido |
| Pelota | Sí (15 s si cae al vacío) | En cualquier posición (cae por gravedad) |
| Micrófono + taburete | Sí (20 s tras clausurarse) | Solo sobre suelo sólido |
| Patatas fritas extra | No | En cualquier posición sobre suelo o plataforma |

---

### 5. Condiciones de Victoria y Derrota

#### Victoria
El nivel se supera cuando:
- Al menos **N ratones** entran en la madriguera (N definido por nivel).
- De esos N, al menos **M llevan una patata** (M definido por nivel).

Si se cumplen ambas condiciones, el nivel termina con pantalla de victoria.

#### Derrota
El nivel se pierde cuando:
- Todos los ratones están en estado `crying` o han entrado ya en la madriguera, y **no se han cumplido** las condiciones de victoria.

#### Estado "madre triste"
Si entran suficientes ratones pero con menos patatas de las requeridas, la madre aparece triste en la pantalla de resultado (animación especial). El nivel se considera fallado.

---

### 6. Ciclo de Juego

```
Menú principal
    └─ Selección de nivel (lista estática o modo procedural)
         └─ Carga del nivel (parseo del PNG)
              └─ Partida en curso
                   ├─ El jugador coloca objetos en el escenario
                   ├─ Los ratones salen de la zona de inicio y caminan
                   ├─ Interacciones: gatos, pingüinos, objetos, patatas
                   └─ Condición de victoria/derrota evaluada continuamente
                        ├─ Victoria → Pantalla de resultado → Siguiente nivel / Menú
                        └─ Derrota  → Pantalla de resultado → Reintentar / Menú
```

---

### 7. Parámetros Globales de Diseño

| Parámetro | Valor por defecto | Notas |
|---|---|---|
| FPS | 60 | Fijado en Phaser config |
| Tamaño de tile | 16 px | Unidad de terreno |
| Resolución nivel PNG | 80 × 45 píxeles | 1 px = 1 tile 16×16 |
| Velocidad ratón | 60 px/s | |
| Velocidad gato (paseo) | 30 px/s | |
| Radio detección gato | 2 tiles (32 px) | |
| Umbral caída segura | 3 tiles (48 px) | Configurable por nivel |
| Intervalo pingüino | 15 – 30 s aleatorio | |
| Intervalo salida ratones | 1 s entre ratones | Configurable por nivel |
| Cooldown micrófono | 20 s | |
| Cooldown pelota (caída) | 15 s | |
| Duración chiste | 5 s | |
