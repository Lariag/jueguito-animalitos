# Lista de Imágenes
## JueguitoOnlain

Todos los sprites se cargan en Phaser y se escalan con `setDisplaySize(anchoObjetivo, altoObjetivo)` para normalizar la resolución a las dimensiones de juego, independientemente del tamaño original del fichero.  
Las imágenes generadas por IA pueden tener resolución y estilo variables; las dimensiones de la columna **"Tamaño en juego"** son las que se usarán en tiempo de ejecución.

---

### 1. Ratones Bebé

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `mouse_idle.png` | 24 × 24 px | Ratón bebé sentado, mirando al frente, aspecto adorable y pequeño. Ojos grandes. Puede ser una hoja de sprite con 2-4 frames de respiración/parpadeo. |
| `mouse_walk.png` | 24 × 24 px | Hoja de sprite (4-6 frames) de ratón bebé caminando, con sus patitas moviéndose. Vista lateral. |
| `mouse_carry.png` | 24 × 32 px | Ratón bebé caminando con una bolsa de patatas fritas a la espalda. Más alto que el normal por la bolsa. Hoja de sprite (4-6 frames). |
| `mouse_climb.png` | 24 × 24 px | Ratón bebé escalando una pared con un mini kit de escalada (arnés, cuerda). Vista lateral. Hoja de sprite (3-4 frames). |
| `mouse_dig.png` | 24 × 24 px | Ratón bebé con las uñas largas afiladas excavando hacia abajo. Tierra volando a los lados. Hoja de sprite (3-4 frames). |
| `mouse_cry.png` | 24 × 24 px | Ratón bebé llorando, ojos cerrados, lágrimas grandes, aspecto muy triste/adorable. Hoja de sprite (2-3 frames de llanto). |
| `mouse_joke.png` | 24 × 32 px | Ratón bebé subido a un taburete con un micrófono, gesticulando como un comediante. Hoja de sprite (3-4 frames de animación de chiste). |
| `mouse_rescued.png` | 24 × 24 px | Ratón bebé contento entrando por una puerta/túnel. Solo necesita 1-2 frames. |
| `mouse_kit_badge.png` | 12 × 12 px | Pequeño icono de mochila/arnés que se muestra sobre la cabeza del ratón cuando tiene kit de escalada. Estático. |
| `mouse_fall.png` | 24 × 24 px | Ratón bebé cayendo con expresión de susto, patitas en el aire. Hoja de sprite (2 frames). |

---

### 2. Gatos Bebé

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `cat_sit.png` | 32 × 32 px | Gato bebé sentado tranquilamente, aspecto adorable pero amenazador. Ojitos grandes. Hoja de sprite (2-3 frames de parpadeo/respiración). |
| `cat_walk.png` | 32 × 32 px | Gato bebé dando pasitos lentos. Vista lateral. Hoja de sprite (4 frames). |
| `cat_jump.png` | 32 × 40 px | Gato bebé en el aire intentando saltar, patas extendidas. 1-2 frames. |
| `cat_fall_face.png` | 32 × 32 px | Gato bebé cayendo de cara al suelo (animación cómica). Polvo al impactar. Hoja de sprite (3 frames: caída, impacto, estrellas). |
| `cat_stunned.png` | 32 × 32 px | Gato bebé aturdido con estrellitas girando sobre la cabeza, ojos en espiral. Hoja de sprite (3-4 frames). |
| `cat_bite.png` | 32 × 32 px | Gato bebé mordiendo algo (boca muy abierta, expresión cómica). Hoja de sprite (3 frames). |

---

### 3. Pingüinos con Jetpack

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `penguin_fly.png` | 32 × 40 px | Pingüino bebé con jetpack en la espalda y gafas de sol, volando. Las llamas del jetpack visibles abajo. Hoja de sprite (3-4 frames de aleteo/llamas). |
| `penguin_grab.png` | 32 × 48 px | Pingüino agarrando a alguien bajo él (patas extendidas hacia abajo). 2 frames. |
| `penguin_listen.png` | 32 × 40 px | Pingüino posado, inclinado hacia adelante con expresión atenta y curiosa. Hoja de sprite (2-3 frames). |
| `penguin_punk.png` | 32 × 40 px | Variante punk del pingüino: cresta de colores (mohawk), aún con jetpack y gafas de sol. Mismo número de frames que `penguin_fly.png`. |

---

### 4. Objetos Colocables

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `trampoline.png` | 48 × 16 px | Cama elástica vista de frente/lateral: estructura de metal con tela tensada en el centro. Estática o con 2 frames (normal + comprimida al impacto). |
| `trampoline_bounce.png` | 48 × 16 px | Versión comprimida de la cama al recibir un impacto. Puede ser parte del spritesheet de `trampoline.png`. |
| `dispenser.png` | 24 × 32 px | Dispensador de kits de escalada: una pequeña máquina/caja con un panel frontal que muestra un arnés en miniatura. Estático o 2 frames (activo/vacío). |
| `nail_sharpener.png` | 24 × 24 px | Afilador de uñas: pequeño aparato o piedra de afilar, con unas marcas brillantes. Estático. |
| `ball.png` | 20 × 20 px | Pelota: esférica, con textura sencilla. Hoja de sprite (4-8 frames de rotación para simular rodadura). |
| `microphone.png` | 16 × 32 px | Micrófono de pie (pie + micro). Estático. |
| `stool.png` | 20 × 16 px | Taburete de madera pequeño. Estático. |
| `microphone_used.png` | 16 × 32 px | Micrófono clausurado: inclinado, con un lazo de "clausurado" o aspecto apagado. Estático. |
| `chips_bag.png` | 20 × 24 px | Bolsa de patatas fritas: bolsa con estampado de queso y cebolla, visualmente apetecible. Estática. |
| `chips_bag_carried.png` | 20 × 24 px | Misma bolsa pero vista "a la espalda" de un ratón (puede ser la misma imagen con diferente Z-order). |

---

### 5. Terreno y Escenario

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `tile_ground.png` | 16 × 16 px | Tile de terreno sólido: tierra/roca con textura sencilla. Se repetirá en todo el mapa. |
| `tile_ground_top.png` | 16 × 16 px | Variante superior del tile (con algo de hierba o borde superior diferenciado). Opcional, mejora visual. |
| `tile_wall_bg.png` | 16 × 16 px | Tile de pared de fondo (decorativo): ladrillo, piedra o madera, aspecto de interior/cueva. |
| `background.png` | 1280 × 720 px | Fondo de cielo/interior completo: imagen fija del escenario detrás del terreno. Puede ser un gradiente o ilustración simple. |
| `burrow_entrance.png` | 48 × 48 px | Entrada de la madriguera: pequeña puerta/arco en una pared, con aspecto acogedor. Puede tener 2-3 frames de animación de "puerta abierta". |
| `start_zone.png` | 64 × 32 px | Zona de siesta: pequeña cama o colchoneta donde los ratones "aparecen" al inicio. Puede tener 2 frames (con/sin ratones dormidos). |

---

### 6. Efectos Visuales (VFX)

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `vfx_dust.png` | 24 × 24 px | Nube de polvo al caer o impactar. Hoja de sprite (4-5 frames de expansión y desvanecimiento). |
| `vfx_stars.png` | 32 × 16 px | Estrellitas girando (para aturdimiento del gato). Hoja de sprite (4-6 frames). |
| `vfx_dig.png` | 32 × 16 px | Tierra volando al excavar. Hoja de sprite (3-4 frames). |
| `vfx_bounce.png` | 16 × 16 px | Destello o arco de rebote al saltar de la cama elástica. Hoja de sprite (3 frames). |
| `vfx_heart.png` | 16 × 16 px | Corazón pequeño que aparece al rescatar un ratón. Hoja de sprite (3 frames: aparece, late, desvanece). |
| `vfx_sweat.png` | 12 × 12 px | Gota de sudor (para momentos de tensión de los ratones). Estático o 2 frames. |
| `vfx_speech_bubble.png` | 64 × 32 px | Burbuja de diálogo vacía con rabo, para mostrar los chistes o expresiones. Estática. |
| `vfx_jetpack_flame.png` | 16 × 24 px | Llama del jetpack del pingüino (si no está incluida en el sprite del pingüino). Hoja de sprite (3 frames). |

---

### 7. Interfaz de Usuario

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `ui_panel_bottom.png` | 1280 × 80 px | Fondo de la barra de paleta inferior: textura de madera/metal semi-transparente. |
| `ui_panel_top.png` | 1280 × 40 px | Fondo del panel de información superior. |
| `ui_button_normal.png` | 160 × 48 px | Botón de menú en estado normal: borde redondeado, estilo pixel art. |
| `ui_button_hover.png` | 160 × 48 px | Botón en estado hover: ligeramente más brillante o con borde destacado. |
| `ui_button_pressed.png` | 160 × 48 px | Botón en estado presionado: ligeramente desplazado o más oscuro. |
| `ui_button_disabled.png` | 160 × 48 px | Botón desactivado: grisáceo. |
| `ui_icon_mouse.png` | 24 × 24 px | Icono de ratón para el contador del HUD. Cabeza de ratón bebé simplificada. |
| `ui_icon_chips.png` | 24 × 24 px | Icono de patata para el contador del HUD. Bolsita miniatura. |
| `ui_icon_pause.png` | 32 × 32 px | Icono de pausa (dos barras verticales). |
| `ui_icon_speed.png` | 32 × 32 px | Icono de velocidad ×2 (flechas dobles o "×2" en pixel art). |
| `ui_cooldown_overlay.png` | 48 × 48 px | Overlay circular o cuadrado oscuro que cubre el icono del objeto en cooldown. |
| `ui_logo.png` | 512 × 128 px | Logo del juego en pixel art con el nombre y algún motivo de ratón/queso. |
| `ui_menu_bg.png` | 1280 × 720 px | Fondo del menú principal: escena del nivel con ratones durmiendo y un gato al fondo. |
| `ui_victory.png` | 512 × 256 px | Ilustración de victoria: ratones en la madriguera con la madre abrazándolos. |
| `ui_defeat.png` | 512 × 256 px | Ilustración de derrota estándar: madre mirando triste a la puerta vacía. |
| `ui_defeat_nochips.png` | 512 × 256 px | Ilustración de derrota sin patatas: madre con plato vacío y expresión decepcionada/cómica. |
| `ui_loading_bar_bg.png` | 400 × 32 px | Fondo de la barra de carga (barra vacía). |
| `ui_loading_bar_fill.png` | 400 × 32 px | Relleno de la barra de carga (se escala horizontalmente). |

---

### 8. Cursor

| Nombre de fichero | Tamaño en juego | Descripción / Contenido |
|---|---|---|
| `cursor_default.png` | 24 × 24 px | Cursor por defecto: mano de ratón bebé apuntando con el dedito. |
| `cursor_place_valid.png` | 32 × 32 px | Cursor con objeto fantasma válido: mano + silueta verde del objeto seleccionado. |
| `cursor_place_invalid.png` | 32 × 32 px | Cursor con objeto fantasma inválido: mano + silueta roja del objeto. |

---

### Notas de Generación con IA

- Solicitar siempre **fondo transparente (PNG con canal alfa)** para todos los sprites de entidades, objetos y VFX.
- Especificar estilo coherente en el prompt: *"pixel art, cute baby [animal], transparent background, simple shading"*.
- Los fondos de escenario (`background.png`, `ui_menu_bg.png`) pueden ser ilustraciones sin transparencia.
- Para hojas de sprite, indicar el número de frames y la disposición horizontal o en cuadrícula.
- Si la IA genera la imagen a mayor resolución (ej. 512×512 para un sprite 24×24), guardarlo tal cual; Phaser aplicará `setDisplaySize` para mostrarlo en el tamaño correcto.
