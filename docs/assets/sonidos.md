# Lista de Sonidos
## JueguitoOnlain

Todos los sonidos se cargan mediante la API de audio de Phaser 3.  
Se preferirán formatos **OGG** (mejor soporte en Firefox) y **MP3** (Safari/Chrome), incluyendo ambas versiones cuando sea posible.  
Los nombres de fichero se usan sin extensión en el código; Phaser elige el formato disponible.

---

### 1. Ratones Bebé

| Nombre de fichero | Tipo | Duración aprox. | Descripción |
|---|---|---|---|
| `mouse_step` | One-shot | 0.1 s | Paso pequeño de ratoncito: sonido suave, como un "tap" en madera. Se reproduce cada 2-3 frames de animación de caminata. |
| `mouse_squeak_idle` | One-shot | 0.5 – 1 s | Maullidito (chillido suave) de ratón bebé en estado `idle`. Se reproduce de forma aleatoria con baja probabilidad. |
| `mouse_squeak_scared` | One-shot | 0.5 s | Chirrido agudo de susto. Al caer al vacío o cuando el gato se acerca. |
| `mouse_cry` | Loop | Variable | Llanto de ratoncito bebé: suave, repetitivo, muy tierno/triste. Se reproduce mientras el ratón está en estado `crying`. |
| `mouse_eat` | One-shot | 0.8 s | Sonido de masticado/crujido al recoger las patatas fritas. |
| `mouse_climb` | Loop | Variable | Sonido de arañazo/escalada suave mientras escala. |
| `mouse_dig` | Loop | Variable | Sonido de tierra moviéndose, arañazos rítmicos mientras excava. |
| `mouse_joke_start` | One-shot | 0.5 s | Toc-toc o apertura del micrófono. Marca el inicio del chiste. |
| `mouse_joke_punchline` | One-shot | 1 – 2 s | Redoble cómico (estilo "ba dum tss") o risa de ratoncito al terminar el chiste. |
| `mouse_rescued` | One-shot | 1 s | Chillido alegre de ratón al entrar en la madriguera. |

---

### 2. Gatos Bebé

| Nombre de fichero | Tipo | Duración aprox. | Descripción |
|---|---|---|---|
| `cat_meow_idle` | One-shot | 0.8 – 1.5 s | Maullidito de bebé, suave y agudo. Se reproduce aleatoriamente con baja probabilidad. |
| `cat_meow_bite` | One-shot | 0.5 s | Maullido más fuerte y repentino, al morder a un ratón. |
| `cat_jump` | One-shot | 0.3 s | Pequeño sonido de salto (esfuerzo cómico). |
| `cat_fall` | One-shot | 0.5 s | Golpe cómico al caer de cara. Tipo "thud" suave + boing. |
| `cat_stunned` | Loop | Variable | Sonido de estrellitas girando o campanas suaves, mientras el gato está aturdido. |

---

### 3. Pingüinos

| Nombre de fichero | Tipo | Duración aprox. | Descripción |
|---|---|---|---|
| `penguin_jetpack` | Loop | Variable | Rugido/zumbido del jetpack. Sonido mecánico cómico, como un motor pequeño. Se reproduce mientras el pingüino vuela. |
| `penguin_appear` | One-shot | 0.5 s | Sonido de entrada del pingüino: "whoosh" de llegada. |
| `penguin_grab` | One-shot | 0.3 s | Sonido de agarre: "snap" rápido. |
| `penguin_leave` | One-shot | 0.5 s | Sonido de salida: "whoosh" de partida. |
| `penguin_laugh` | One-shot | 1 – 2 s | Sonido del pingüino escuchando el chiste: graznido de risa cómico. |

---

### 4. Objetos Colocables

| Nombre de fichero | Tipo | Duración aprox. | Descripción |
|---|---|---|---|
| `trampoline_bounce` | One-shot | 0.4 s | "Boing" elástico al rebotar. |
| `dispenser_pop` | One-shot | 0.3 s | "Pop" o click al dispensar un kit de escalada. |
| `nailsharpener_use` | One-shot | 0.5 s | Sonido de afilado metálico (chsss). |
| `ball_roll` | Loop | Variable | Rodadura suave de pelota sobre el terreno. Se reproduce mientras la pelota se mueve. |
| `ball_bounce` | One-shot | 0.2 s | Pequeño rebote de pelota. |
| `ball_hit_cat` | One-shot | 0.4 s | Golpe cómico de pelota contra el gato. "Bonk". |
| `ball_hit_mouse` | One-shot | 0.3 s | Pequeño golpe de pelota contra ratón. |
| `microphone_feedback` | One-shot | 0.3 s | Breve feedback de micro al activarse. |
| `microphone_close` | One-shot | 0.5 s | Sonido de "clausurado": micro cayendo, silla arrastrándose. |
| `place_object` | One-shot | 0.2 s | Sonido de colocar un objeto en el escenario: "click" o "thud" suave. |
| `place_invalid` | One-shot | 0.2 s | Sonido de colocación inválida: "buzz" o tono negativo. |

---

### 5. Interfaz de Usuario

| Nombre de fichero | Tipo | Duración aprox. | Descripción |
|---|---|---|---|
| `ui_click` | One-shot | 0.1 s | Clic de botón de menú. |
| `ui_hover` | One-shot | 0.05 s | Hover sobre botón (opcional, muy sutil). |
| `ui_select_object` | One-shot | 0.15 s | Seleccionar objeto de la paleta. |
| `ui_level_start` | One-shot | 1.5 s | Fanfarria corta de inicio de nivel. |
| `ui_victory` | One-shot | 3 – 5 s | Melodía de victoria alegre (acorde con ratones). |
| `ui_defeat` | One-shot | 3 – 5 s | Melodía de derrota (triste pero cómica, no dramática). |
| `ui_countdown` | One-shot | 0.2 s × 3 | Pitido de cuenta atrás antes de que salgan los ratones. |
| `ui_cooldown_ready` | One-shot | 0.3 s | Sonido de objeto disponible de nuevo tras cooldown: "ding" o campanita. |

---

### 6. Música de Fondo

| Nombre de fichero | Tipo | Descripción |
|---|---|---|
| `music_menu` | Loop | Música de menú principal: melodía alegre y juguetona, ritmo suave. Estilo toy/children. |
| `music_game_01` | Loop | Música de partida: melodía animada pero no agresiva, con instrumentos "juguetón". Ritmo moderado. |
| `music_game_02` | Loop | Variante de música de partida, para alternar entre niveles o usar en niveles difíciles. |
| `music_victory` | One-shot | Melodía completa de victoria que puede fundirse con la pantalla de resultado. |

---

### 7. Efectos de Entorno

| Nombre de fichero | Tipo | Duración aprox. | Descripción |
|---|---|---|---|
| `sfx_tile_destroy` | One-shot | 0.2 s | Sonido de tile de terreno destruido al excavar: crujido/derrumbe suave. |
| `sfx_fall_thud` | One-shot | 0.3 s | Golpe de una entidad al caer de altura: "thud" o "splat" cómico. |
| `sfx_wind` | Loop (ambiental) | Variable | Viento suave de ambiente, muy bajo volumen. Opcional, para dar profundidad. |

---

### Notas de Generación de Sonidos

- Preferir sonidos **cortos y limpios** para los one-shot. Los loops deben tener un punto de repetición sin click/pop.
- Los sonidos de ratón y gato deben ser **agudos y suaves** (tonos de bebé), nunca graves o amenazadores.
- La música debe tener un punto de loop claro y no resultar irritante tras varias repeticiones.
- Herramientas sugeridas para generación: BFXR/SFXR (para efectos 8-bit), Suno o Udio (para música), ElevenLabs (para voces/sonidos animales estilizados).
- Todos los ficheros de audio deben proporcionarse en **OGG + MP3** para compatibilidad cross-browser.
