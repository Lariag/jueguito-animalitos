# Interfaz de Usuario (UI/UX)
## JueguitoOnlain

---

### 1. Pantallas del Juego

```
Menú Principal
    ├── Selección de Nivel
    │       └── Partida en Curso (GameScene + UIScene overlay)
    │               ├── Pantalla de Victoria
    │               └── Pantalla de Derrota
    └── Modo Procedural (ProceduralScene)
            └── Partida en Curso (GameScene + UIScene overlay)
                    ├── Pantalla de Victoria
                    └── Pantalla de Derrota
```

---

### 2. Menú Principal

**Fondo:** Ilustración del escenario del juego con ratones dormidos en su zona de siesta y un gato sentado al fondo.  
**Elementos:**
- Título del juego (tipografía pixel art, con sombra).
- Botón **"Jugar"** → navega a Selección de Nivel.
- Botón **"Modo Procedural"** → navega a ProceduralScene.
- Versión del juego (texto pequeño, esquina inferior derecha).

**Estilo:** Fondo animado (ciclo de día/noche lento, opcional para demo).

---

### 3. Selección de Nivel

**Descripción:** Lista o cuadrícula de niveles disponibles.

**Elementos por nivel:**
- Nombre del nivel.
- Thumbnail del PNG del nivel (escalado).
- Condición de victoria resumida: "Salva X ratones con Y patatas".
- Estado: disponible (sin bloqueo en el prototipo, todos desbloqueados).
- Botón de selección.

**Controles:**
- Clic en un nivel → arranca la partida.
- Botón **"Volver"** → Menú Principal.

---

### 4. HUD de Partida (UIScene — overlay sobre GameScene)

El HUD es una escena separada de Phaser superpuesta sobre la escena de juego. Tiene fondo semi-transparente en las zonas de UI para no tapar el nivel.

#### 4.1 Paleta de Objetos (parte inferior)

Una barra horizontal en la parte inferior de la pantalla con los objetos disponibles.

```
┌────────────────────────────────────────────────────────────────────────────┐
│  [🛏 Cama] x2  [📦 Kits] x1  [💅 Afilador] x0  [⚽ Pelota] x1  [🎤 Mic] x1  [🥔 Patatas] x2  │
└────────────────────────────────────────────────────────────────────────────┘
```

- Cada objeto muestra su icono/sprite, cantidad disponible y, si está en cooldown, un **contador regresivo** en segundos en lugar del número.
- El objeto seleccionado actualmente tiene un borde o brillo destacado.
- Los objetos con cantidad 0 o en cooldown aparecen en gris y no son seleccionables.
- Hacer clic en un objeto lo selecciona; luego el jugador hace clic en el escenario para colocarlo.
- Teclas numéricas (1-6) seleccionan los objetos en orden.
- **Escape** o clic derecho cancela la selección actual.

#### 4.2 Panel de Información (parte superior)

```
┌──────────────────────────────────────────────────────┐
│  🐭 Ratones: 3/5   🥔 Con patata: 1/2   ⏱ 01:34   │
└──────────────────────────────────────────────────────┘
```

- **Ratones:** cuántos han llegado a la madriguera / total que aparecerán.
- **Con patata:** cuántos de los llegados llevaban patata / mínimo requerido.
- **Tiempo:** cronómetro al alza (informativo, no hay límite de tiempo en el prototipo).
- Si `ratonesSalvados >= condicion.ratonesSalvados` Y `conPatata >= condicion.conPatata`, se dispara la condición de victoria.

#### 4.3 Indicador de Colocación

Al seleccionar un objeto, el cursor cambia y se muestra un **ghost** semi-transparente del objeto siguiendo al ratón.
- **Verde:** colocación válida.
- **Rojo:** colocación inválida (reglas no cumplidas).
- Clic para colocar si es válido.

#### 4.4 Botones de Control

Esquina superior derecha:
- **Pausa (⏸):** pausa la partida. Muestra un overlay con opciones "Continuar", "Reiniciar", "Menú Principal".
- **Velocidad (x1 / x2):** duplica la velocidad de la simulación (útil para esperar a los ratones).

---

### 5. Pantalla de Victoria

Se muestra cuando se cumplen las condiciones de victoria.

**Elementos:**
- Animación de los ratones entrando en la madriguera mientras la madre los abraza.
- Texto: **"¡Lo conseguiste!"**
- Resumen:
  - Ratones salvados: N/Total
  - Con patata: M/Requeridos
  - Tiempo total.
- Botón **"Siguiente nivel"** (si existe) o **"Volver al menú"**.
- Botón **"Reintentar"** (jugar el mismo nivel de nuevo).

---

### 6. Pantalla de Derrota

Se muestra cuando ya no quedan ratones activos y no se han cumplido las condiciones.

**Variantes:**

**A) Derrota estándar** (no llegaron suficientes ratones):
- La madre aparece mirando con cara triste hacia la puerta.
- Texto: **"Tu mamá te espera…"**

**B) Derrota "sin patatas"** (llegaron suficientes ratones pero sin patata):
- La madre aparece con cara triste sosteniendo el plato vacío.
- Texto: **"¿Sin patatas? ¡Qué decepción!"** *(animación cómica)*

**Elementos comunes:**
- Resumen: ratones salvados / con patata.
- Botón **"Reintentar"**.
- Botón **"Volver al menú"**.

---

### 7. Modo Procedural (ProceduralScene)

**Descripción:** Pantalla con formulario de parámetros para generar un nivel al azar.

**Elementos:**
- Título: **"Generador de Niveles"**
- Controles deslizantes (sliders) o inputs numéricos para cada parámetro:
  - Número de ratones (2-15)
  - Número de gatos (0-5)
  - Número de patatas (1-10)
  - Porcentaje de suelo (30-80%)
  - Número de agujeros (0-8)
  - Número de plataformas (0-6)
  - Cantidad de cada objeto colocable (0-5 c/u)
- Botón **"¡Generar y Jugar!"** → genera el nivel y arranca la partida.
- Botón **"Volver"** → Menú Principal.
- Nota visual: *"El modo procedural no guarda progreso."*

---

### 8. Controles del Jugador

| Acción | Control |
|---|---|
| Seleccionar objeto (paleta) | Clic izquierdo en icono de paleta / tecla 1-6 |
| Colocar objeto | Clic izquierdo en el escenario |
| Cancelar selección | Clic derecho / Escape |
| Pausar | P / botón ⏸ |
| Velocidad ×2 | F / botón velocidad |
| Desplazar cámara | Arrastrar con clic medio, o mover el ratón a los bordes de pantalla |

---

### 9. Tipografía y Estilo Visual

- **Tipografía principal:** pixel art (ej. Press Start 2P de Google Fonts, cargada vía CDN o incluida localmente).
- **Tipografía secundaria (textos largos):** fuente pixel sans-serif legible (ej. Pixelify Sans).
- **Paleta de colores UI:** tonos cálidos y pastel coherentes con la temática de ratones bebé.
- **Sprites:** generados por IA; el tamaño de visualización en Phaser se normaliza con `setDisplaySize` a las dimensiones objetivo definidas en `imagenes.md` independientemente de la resolución original del fichero.
