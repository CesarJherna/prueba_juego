# Neon Defense — Tower Defense Web Game

## 1. Descripción general

Crear un juego **Tower Defense para navegador**, desarrollado principalmente con:

- HTML5
- CSS3
- JavaScript ES6+
- HTML5 Canvas
- SVG
- Web Audio API cuando sea conveniente
- LocalStorage

El juego debe poder ejecutarse como una página web estática y ser compatible con:

- Google Chrome
- Microsoft Edge
- Firefox

El proyecto debe poder publicarse en:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages
- Hostinger

No se requiere backend para la primera versión.

---

# 2. Concepto del juego

El jugador debe defender una base contra diferentes oleadas de enemigos.

Los enemigos recorren un camino determinado en el mapa hasta llegar a la base.

El jugador debe:

1. Construir torretas.
2. Construir estructuras económicas.
3. Administrar monedas.
4. Mejorar torretas.
5. Elegir estratégicamente qué torretas utilizar.
6. Adaptarse al layout del mapa.
7. Sobrevivir a las oleadas.

El juego debe tener:

- Modo Normal
- Modo Difícil
- Modo Campaña

---

# 3. Cambio de dirección artística

## IMPORTANTE

La estética originalmente propuesta era completamente neon.

Después de probar el concepto, se considera que una estética demasiado neon resulta visualmente saturada.

Por lo tanto:

**NO utilizar neon excesivamente.**

La nueva dirección visual debe ser:

### Sci-Fi táctico / tecnológico

Inspiración conceptual:

- Instalación militar futurista
- Centro de investigación
- Base tecnológica
- Tecnología avanzada
- Interfaces tácticas
- Ciencia ficción sobria

El neon debe utilizarse únicamente como:

- Indicador de selección
- Efectos de energía
- Disparos
- Alertas
- Elementos interactivos

No utilizar colores neon en todos los elementos.

---

# 4. Paleta visual

Utilizar principalmente:

- Gris oscuro
- Gris metálico
- Azul oscuro
- Negro
- Blanco/gris claro
- Verde tecnológico
- Naranja para alertas
- Rojo para enemigos

Los colores brillantes deben utilizarse únicamente para llamar la atención sobre elementos importantes.

Ejemplo conceptual:

```text
Fondo
████████████████
Gris oscuro / azul oscuro

Estructuras
████████████████
Gris metálico

UI
████████████████
Negro translúcido

Aliados
████████████████
Azul / verde

Enemigos
████████████████
Rojo / naranja

Energía
████████████████
Cian utilizado moderadamente
```

---

# 5. Objetivo visual

El juego debe parecer un:

**Tower Defense táctico de ciencia ficción**

y no un:

**juego completamente saturado de colores neon.**

La prioridad visual debe ser:

1. Legibilidad.
2. Diferenciación entre elementos.
3. Apariencia profesional.
4. Sensación de estrategia.
5. Animaciones atractivas.
6. Uso moderado de efectos.

---

# 6. Música

Agregar música de fondo que combine con la estética.

La música debe transmitir:

- Ciencia ficción
- Estrategia
- Tensión
- Tecnología
- Combate

Evitar música demasiado rápida o agresiva durante todo el juego.

La música debe tener diferentes intensidades.

## Menú

Música ambiental tranquila.

## Durante la partida

Música de estrategia/ciencia ficción con ritmo moderado.

## Oleadas difíciles

Aumentar ligeramente la tensión.

## Última oleada

Utilizar una variante más intensa.

## Victoria

Música corta de celebración.

## Derrota

Música corta de tensión/fallo.

---

# 7. Implementación de audio

Prioridad:

### Opción A

Utilizar archivos de audio libres de derechos.

### Opción B

Utilizar Web Audio API para generar efectos simples.

No utilizar contenido con copyright sin autorización.

El sistema debe incluir:

```text
Music ON/OFF
SFX ON/OFF
Music Volume
SFX Volume
```

Guardar las preferencias en:

```javascript
localStorage
```

Importante:

Los navegadores pueden bloquear el autoplay.

La música debe comenzar después de una interacción del usuario, por ejemplo al presionar:

```text
PLAY
```

---

# 8. Torres

La primera versión debe tener al menos:

**5 tipos de torretas.**

No limitar el diseño a solamente tres.

---

# 9. Torre 1 — Assault Turret

Torre equilibrada.

Características:

- Daño medio
- Alcance medio
- Velocidad media
- Precio medio

Función:

Torre general.

Visual:

- Torreta metálica pequeña
- Barril móvil
- Disparo de energía moderado

---

# 10. Torre 2 — Rapid Turret

Especializada en velocidad.

Características:

- Daño bajo
- Alcance medio
- Velocidad de ataque muy alta
- Precio medio

Función:

Eliminar enemigos rápidos.

Visual:

- Dos cañones
- Animación rápida

---

# 11. Torre 3 — Heavy Cannon

Especializada en daño.

Características:

- Daño alto
- Alcance largo
- Velocidad de ataque baja
- Precio alto

Función:

Eliminar enemigos pesados.

Visual:

- Gran cañón
- Retroceso al disparar
- Explosión de impacto

---

# 12. Torre 4 — Slow Tower

Nueva torre.

Características:

- Daño bajo
- Alcance medio
- Reduce velocidad de enemigos
- Precio medio

Función:

Control de grupos.

Ejemplo:

```text
Enemy speed
100%

↓

Slow effect

65%
```

La reducción debe tener una duración limitada.

---

# 13. Torre 5 — Splash Tower

Nueva torre.

Características:

- Daño medio
- Alcance medio
- Ataques lentos
- Daño en área

Función:

Eliminar grupos de enemigos.

El ataque debe afectar enemigos cercanos al objetivo principal.

---

# 14. Posibles torres futuras

La arquitectura debe permitir añadir posteriormente:

- Torre eléctrica
- Torre de francotirador
- Torre de apoyo
- Torre antiaérea
- Torre de misiles
- Torre de fuego
- Torre de veneno
- Torre de hielo

No es necesario implementar todas inicialmente.

---

# 15. Mejoras de torretas

Cada torre tendrá:

```text
Nivel 1
Nivel 2
Nivel 3
```

Sin embargo:

**Nivel 3 NO debe ser excesivamente poderoso.**

El objetivo es que una torre nivel 3 sea claramente mejor, pero no sustituya la necesidad de construir otras torres.

---

# 16. Balance de torretas

Las mejoras deben tener beneficios progresivos.

Ejemplo:

### Nivel 1

Daño:

100%

### Nivel 2

Daño:

130–140%

### Nivel 3

Daño:

160–180%

No utilizar incrementos exagerados como:

```text
Nivel 1 = 100
Nivel 2 = 300
Nivel 3 = 900
```

Evitar que una sola torre nivel 3 pueda defender prácticamente todo el mapa.

---

# 17. Mejoras visuales

Este punto es obligatorio.

Cada nivel debe tener un cambio visual claramente reconocible.

## Nivel 1

Torre básica.

## Nivel 2

Debe agregar elementos visuales como:

- Segundo componente
- Armadura adicional
- Luces
- Cañón mejorado
- Base reforzada

## Nivel 3

Debe presentar una transformación visual evidente:

- Nueva estructura
- Mayor tamaño
- Cañón avanzado
- Elementos adicionales
- Animación especial
- Efecto de energía moderado

El jugador debe poder identificar visualmente:

```text
Nivel 1 ≠ Nivel 2 ≠ Nivel 3
```

sin tener que abrir el menú de estadísticas.

---

# 18. Animaciones de mejora

Al subir de nivel una torre:

1. Detener brevemente la torre.
2. Mostrar una animación de mejora.
3. Mostrar partículas.
4. Mostrar un pequeño efecto de energía.
5. Cambiar el modelo visual.
6. Mostrar:

```text
UPGRADE!
LEVEL 2
```

o

```text
UPGRADE!
LEVEL 3
```

La animación debe ser breve y no bloquear el juego.

---

# 19. Sistema de economía

Además de obtener monedas eliminando enemigos, implementar un sistema de generación pasiva de recursos.

El jugador podrá construir:

**estructuras económicas.**

---

# 20. Estructura económica — Resource Generator

Genera monedas automáticamente.

Ejemplo:

```text
Costo: 100

Generación:
+10 monedas cada 10 segundos
```

El jugador debe decidir:

```text
¿Construyo una torre ahora?

o

¿Invierto en generación de recursos?
```

Esto agrega una capa estratégica.

---

# 21. Estructura económica — Advanced Generator

Disponible posteriormente en campaña o mapas avanzados.

Ejemplo:

```text
Costo: 200

+25 monedas cada 10 segundos
```

Debe ser más rentable, pero requerir una inversión mayor.

---

# 22. Limitación de estructuras económicas

No permitir construir recursos infinitamente.

Cada mapa debe tener un número limitado de casillas económicas.

Ejemplo:

```text
Mapa 1:
2 casillas económicas

Mapa 2:
3 casillas económicas

Mapa 3:
4 casillas económicas
```

Esto obliga al jugador a tomar decisiones.

---

# 23. Riesgo del sistema de farmeo

El sistema económico debe estar balanceado.

No permitir:

```text
Construir generadores
↓
Esperar indefinidamente
↓
Conseguir dinero infinito
↓
Construir una cantidad absurda de torres
```

La economía debe complementar el combate, no reemplazarlo.

---

# 24. Modos de dificultad

Implementar:

## Normal

Experiencia estándar.

Características:

- Recursos normales
- Cantidad normal de enemigos
- Todas las casillas principales disponibles
- Progresión equilibrada

---

# 25. Modo Difícil

Debe ser considerablemente más desafiante.

Modificar varios factores:

### Más enemigos

Ejemplo:

```text
Normal:
10 enemigos

Difícil:
14 enemigos
```

### Menos recursos

Ejemplo:

```text
Normal:
100 monedas iniciales

Difícil:
70 monedas iniciales
```

### Más enemigos resistentes

Incrementar ligeramente:

- HP
- Velocidad
- Daño

No exagerar los multiplicadores.

---

# 26. Casillas bloqueadas

En modo difícil algunos lugares de construcción estarán bloqueados.

Ejemplo:

```text
NORMAL

[✓] [✓] [✓]
[✓] [✓] [✓]

DIFÍCIL

[✓] [X] [✓]
[X] [✓] [X]
```

Las casillas bloqueadas pueden representar:

- Ruinas
- Obstáculos
- Terreno inestable
- Edificios destruidos

Esto obliga a modificar la estrategia.

---

# 27. Otras diferencias del modo difícil

Considerar:

- Oleadas más largas
- Menor recompensa por enemigo
- Mayor costo de torretas
- Menor ingreso de estructuras económicas
- Enemigos especiales más frecuentes

No modificar todos los parámetros al máximo simultáneamente.

La dificultad debe sentirse desafiante pero justa.

---

# 28. Modo campaña

Implementar un sistema de campaña.

La campaña estará formada por diferentes mapas.

Ejemplo:

```text
Misión 1
Instalación exterior

Misión 2
Zona industrial

Misión 3
Laboratorio

Misión 4
Centro energético

Misión 5
Base principal
```

Cada misión debe cambiar el layout.

---

# 29. Layouts diferentes

Cada mapa debe tener:

- Camino diferente
- Posiciones de construcción diferentes
- Posiciones económicas diferentes
- Obstáculos diferentes
- Cantidad diferente de casillas

Ejemplo:

### Mapa 1

Camino simple.

### Mapa 2

Camino con curvas.

### Mapa 3

Dos zonas de construcción.

### Mapa 4

Camino dividido.

### Mapa 5

Mapa con múltiples puntos estratégicos.

---

# 30. Sistema de desbloqueo

El jugador comienza con:

```text
Misión 1
```

Al completarla:

```text
Misión 2 desbloqueada
```

Y así sucesivamente.

Guardar progreso mediante:

```javascript
localStorage
```

---

# 31. Selección de campaña

Crear una pantalla:

```text
CAMPAIGN

[1] OUTPOST
    COMPLETED

[2] INDUSTRIAL ZONE
    UNLOCKED

[3] LABORATORY
    LOCKED

[4] ENERGY CORE
    LOCKED

[5] MAIN BASE
    LOCKED
```

---

# 32. Rejugabilidad

El jugador debe poder volver a jugar misiones anteriores.

Esto permite:

- Mejorar puntuación
- Probar diferentes estrategias
- Utilizar diferentes combinaciones de torres
- Experimentar con economía

---

# 33. Sistema de puntuación

Calcular una puntuación basada en:

- Enemigos derrotados
- Salud restante
- Tiempo
- Monedas restantes
- Oleadas completadas
- Dificultad

Ejemplo:

```text
Score =
Enemy Kills
+ Wave Bonus
+ Base Health Bonus
+ Difficulty Bonus
```

---

# 34. Enemigos

Mantener inicialmente tres tipos:

## Basic

Equilibrado.

## Fast

Alta velocidad y poca vida.

## Heavy

Mucha vida y poca velocidad.

La arquitectura debe permitir añadir:

- Boss
- Healer
- Shield
- Flying
- Swarm
- Armored

posteriormente.

---

# 35. Boss

Preparar la arquitectura para enemigos Boss.

No es obligatorio implementarlo en la primera versión.

Un Boss puede aparecer:

```text
Wave 10
```

Características:

- Mucha vida
- Ataques especiales
- Resistencia
- Barra de vida grande

---

# 36. Balance de dificultad

Evitar que el aumento de dificultad sea únicamente:

```text
+1000 HP
```

La dificultad debe surgir de:

- Cantidad
- Velocidad
- Composición
- Posición
- Recursos
- Layout
- Tipos de enemigos

---

# 37. Game Loop

Utilizar:

```javascript
requestAnimationFrame()
```

Separar:

```text
Input
Game State
Update
Collision
Rendering
UI
Audio
```

---

# 38. Arquitectura recomendada

```text
tower-defense/
│
├── index.html
├── README.md
├── GAME_DESIGN.md
│
├── assets/
│   ├── audio/
│   ├── svg/
│   └── generated/
│
├── css/
│   ├── reset.css
│   ├── style.css
│   ├── menu.css
│   └── game-ui.css
│
└── js/
    ├── main.js
    ├── game.js
    ├── config.js
    │
    ├── entities/
    │   ├── Enemy.js
    │   ├── Tower.js
    │   ├── Projectile.js
    │   ├── Base.js
    │   └── ResourceGenerator.js
    │
    ├── towers/
    │   ├── AssaultTower.js
    │   ├── RapidTower.js
    │   ├── HeavyTower.js
    │   ├── SlowTower.js
    │   └── SplashTower.js
    │
    ├── systems/
    │   ├── WaveSystem.js
    │   ├── EconomySystem.js
    │   ├── DifficultySystem.js
    │   ├── CampaignSystem.js
    │   ├── TargetingSystem.js
    │   └── CollisionSystem.js
    │
    ├── rendering/
    │   ├── Renderer.js
    │   ├── Effects.js
    │   └── MapRenderer.js
    │
    ├── audio/
    │   └── AudioManager.js
    │
    └── utils/
        ├── MathUtils.js
        ├── Input.js
        └── Storage.js
```

OpenCode puede simplificar esta estructura si considera que algunos archivos son innecesarios.

---

# 39. Sistema de mapas

Los mapas no deben estar completamente codificados dentro de la lógica del juego.

Crear datos configurables.

Ejemplo:

```javascript
const maps = {
    outpost: {
        path: [...],
        buildSlots: [...],
        resourceSlots: [...],
        blockedSlots: [...]
    },

    industrial: {
        path: [...],
        buildSlots: [...],
        resourceSlots: [...],
        blockedSlots: [...]
    }
};
```

Esto permitirá crear nuevos mapas sin modificar el motor principal.

---

# 40. Sistema de dificultades

Crear una configuración independiente.

Ejemplo:

```javascript
const difficulties = {
    normal: {
        startingCoins: 100,
        enemyHealthMultiplier: 1,
        enemyCountMultiplier: 1,
        rewardMultiplier: 1,
        blockedSlots: 0
    },

    hard: {
        startingCoins: 70,
        enemyHealthMultiplier: 1.2,
        enemyCountMultiplier: 1.3,
        rewardMultiplier: 0.85,
        blockedSlots: 3
    }
};
```

Los valores son ejemplos y deben balancearse mediante pruebas.

---

# 41. Configuración de torres

Todos los valores importantes deben estar centralizados.

Ejemplo:

```javascript
const TOWERS = {
    assault: {
        levels: [
            {
                cost: 50,
                damage: 10,
                range: 100,
                attackSpeed: 1
            },
            {
                cost: 75,
                damage: 14,
                range: 110,
                attackSpeed: 1.1
            },
            {
                cost: 110,
                damage: 18,
                range: 120,
                attackSpeed: 1.2
            }
        ]
    }
};
```

El objetivo es poder modificar el balance sin buscar valores por todo el proyecto.

---

# 42. Principio de balance

Ninguna torre debe ser claramente superior en todas las situaciones.

Cada torre debe tener una función.

Ejemplo:

| Torre   | Fortaleza            | Debilidad      |
| ------- | -------------------- | -------------- |
| Assault | Equilibrada          | No sobresale   |
| Rapid   | Enemigos rápidos     | Poco daño      |
| Heavy   | Enemigos resistentes | Muy lenta      |
| Slow    | Control              | Poco daño      |
| Splash  | Grupos               | Baja velocidad |

---

# 43. Nivel 3

El nivel 3 debe sentirse satisfactorio.

Debe:

- Ser visualmente impresionante.
- Tener mejores estadísticas.
- Tener animaciones ligeramente mejores.
- Ser claramente más fuerte.

Pero debe conservar:

- Costo alto.
- Limitaciones.
- Debilidades de su tipo.

El jugador debe seguir necesitando combinar torres.

---

# 44. Diseño de torres

Cada torre debe tener una silueta fácilmente identificable.

Ejemplo:

```text
ASSAULT
Pequeña / equilibrada

RAPID
Dos cañones

HEAVY
Grande / pesada

SLOW
Emisor de energía

SPLASH
Cañón de área
```

---

# 45. Efectos visuales

Agregar efectos moderados:

- Partículas
- Impactos
- Explosiones
- Retroceso
- Flash de disparo
- Indicadores de daño
- Animación de mejora

No saturar la pantalla.

La legibilidad del mapa siempre tiene prioridad.

---

# 46. Interfaz

HUD superior:

```text
┌──────────────────────────────────────────────┐
│ CORE 100     COINS 150     WAVE 4/10     ⚙  │
└──────────────────────────────────────────────┘
```

Panel inferior:

```text
┌──────────────────────────────────────────────┐
│ ASSAULT  RAPID  HEAVY  SLOW  SPLASH          │
│                                              │
│                 START WAVE                   │
└──────────────────────────────────────────────┘
```

---

# 47. Panel de torre

Cuando se selecciona una torre:

```text
ASSAULT TURRET

LEVEL 2

Damage       14
Range        110
Attack Speed 1.1

[UPGRADE]
[SELL]
```

Mostrar también una representación visual de la torre.

---

# 48. Información visual de mejoras

Al seleccionar una torre mostrar:

```text
CURRENT

Damage: 14

NEXT LEVEL

Damage: 18
Range: +10

[UPGRADE - 110]
```

Esto permite que el jugador entienda qué está comprando.

---

# 49. Modo difícil

Debe poder seleccionarse desde:

```text
PLAY
    ↓
NORMAL
HARD
```

Mostrar una breve descripción.

### Normal

```text
Recommended
Standard resources
```

### Hard

```text
More enemies
Less resources
Blocked positions
Stronger enemies
```

---

# 50. Campaña

Menú principal:

```text
TOWER DEFENSE

[CAMPAIGN]
[QUICK GAME]
[HOW TO PLAY]
[SETTINGS]
```

Quick Game puede permitir:

```text
NORMAL
HARD
```

Campaign permite seleccionar mapas.

---

# 51. Quick Game

Debe existir un modo de partida rápida.

Características:

- Selección de dificultad
- Mapa seleccionado automáticamente
- 10 waves
- Victoria/derrota
- Sin necesidad de completar campaña

---

# 52. Campaña

La campaña debe proporcionar:

- Progresión
- Diferentes mapas
- Dificultad progresiva
- Nuevos layouts
- Nuevas posibilidades estratégicas

---

# 53. Persistencia

Usar `localStorage`.

Guardar:

```javascript
{
    campaignProgress,
    unlockedMaps,
    highScores,
    difficultyRecords,
    settings
}
```

No almacenar información personal.

---

# 54. Responsive Design

Prioridad:

1. Desktop
2. Laptop
3. Tablet

La interfaz debe adaptarse sin ocultar información importante.

En pantallas pequeñas:

- Reducir paneles.
- Ajustar tamaño del canvas.
- Utilizar controles compactos.
- Mantener botones accesibles.

---

# 55. Generación de arte

OpenCode debe generar el diseño del juego mediante código siempre que sea posible.

Preferir:

- SVG
- Canvas
- CSS
- Formas geométricas
- Procedural generation
- Web Audio API

No descargar imágenes aleatorias de internet.

No utilizar assets con copyright dudoso.

---

# 56. Assets

Si se requieren archivos externos:

1. Utilizar únicamente assets libres.
2. Registrar su licencia.
3. Guardarlos dentro de `/assets`.
4. Documentar su origen en `README.md`.

La primera versión debe poder funcionar preferentemente sin assets externos.

---

# 57. Audio

Crear:

```text
AudioManager.js
```

Responsabilidades:

- Música
- Efectos
- Volumen
- Mutear
- Cambio de música por estado

Estados:

```text
MENU
GAME
INTENSE_WAVE
VICTORY
DEFEAT
```

---

# 58. Rendimiento

Objetivo:

**60 FPS aproximadamente.**

Evitar:

- Crear demasiados objetos por frame.
- Manipular constantemente el DOM.
- Efectos excesivos.
- Partículas ilimitadas.
- Cálculos innecesarios.

Usar Canvas para elementos del juego.

---

# 59. Pruebas

OpenCode debe probar específicamente:

## Torres

- Compra
- Colocación
- Ataque
- Upgrade
- Venta

## Economía

- Recompensas
- Generadores
- Límite de generadores
- Costos

## Dificultad

- Normal
- Difícil
- Recursos
- Enemigos
- Casillas bloqueadas

## Campaña

- Desbloqueo
- Guardado
- Mapas
- Layouts

## Audio

- Música
- SFX
- Mute
- Persistencia

---

# 60. Desarrollo incremental

OpenCode NO debe intentar desarrollar todo simultáneamente.

Seguir este orden:

## Fase 1

Fundación.

- HTML
- CSS
- Canvas
- Game loop
- Menú
- HUD

## Fase 2

Mapa.

- Path
- Build slots
- Base
- Obstáculos

## Fase 3

Enemigos.

- Movimiento
- HP
- Daño a base
- Muerte

## Fase 4

Torres.

- Assault
- Rapid
- Heavy

## Fase 5

Combate.

- Targeting
- Projectiles
- Damage

## Fase 6

Torres adicionales.

- Slow
- Splash

## Fase 7

Upgrades.

- Level 2
- Level 3
- Cambios visuales

## Fase 8

Economía.

- Resource Generator
- Economía pasiva
- Límites

## Fase 9

Waves.

- 10 waves
- Balance
- Escalamiento

## Fase 10

Dificultad.

- Normal
- Hard
- Casillas bloqueadas

## Fase 11

Campaña.

- Mapas
- Layouts
- Desbloqueo
- Persistencia

## Fase 12

Audio.

- Música
- SFX
- AudioManager

## Fase 13

Polish.

- Animaciones
- Partículas
- UI
- Transiciones

## Fase 14

Testing.

- Bugs
- Balance
- Performance
- Responsive

---

# 61. Primera tarea para OpenCode

Antes de implementar funcionalidades avanzadas:

1. Leer este archivo completo.
2. Analizar la arquitectura.
3. Crear la estructura inicial.
4. Crear `README.md`.
5. Crear `GAME_DESIGN.md`.
6. Implementar HTML.
7. Implementar CSS.
8. Implementar Canvas.
9. Crear menú.
10. Crear HUD.
11. Crear mapa inicial.
12. Crear camino.
13. Crear base.
14. Crear casillas de construcción.
15. Crear sistema de estado.
16. Crear game loop.

NO implementar todavía:

- Enemigos
- Combate
- Waves
- Upgrades
- Economía
- Campaña

Primero verificar que la fundación funcione correctamente.

---

# 62. Reglas para OpenCode

Antes de cada fase:

1. Revisar el código existente.
2. No sobrescribir funcionalidades que ya funcionan.
3. Mantener la arquitectura modular.
4. Ejecutar pruebas.
5. Corregir errores.
6. Continuar únicamente cuando la fase anterior funcione.

Cuando sea necesario modificar arquitectura:

- Explicar la razón.
- Mantener la solución simple.
- Actualizar README.

---

# 63. Regla importante de diseño

No agregar características solamente porque sean técnicamente posibles.

Cada característica debe aportar:

- Jugabilidad
- Estrategia
- Claridad
- Diversión
- Rejugabilidad

La prioridad es:

```text
Jugabilidad
↓
Balance
↓
Claridad
↓
Diseño
↓
Efectos
```

---

# 64. Definition of Done

El proyecto estará terminado cuando:

- [ ] La página carga correctamente.
- [ ] El menú funciona.
- [ ] La música funciona.
- [ ] El jugador puede iniciar una partida.
- [ ] El mapa se muestra correctamente.
- [ ] Los enemigos aparecen.
- [ ] Los enemigos siguen el camino.
- [ ] La base recibe daño.
- [ ] Existen 5 tipos de torretas.
- [ ] Las torretas atacan.
- [ ] Existen proyectiles.
- [ ] Los enemigos reciben daño.
- [ ] Los enemigos mueren.
- [ ] El jugador recibe monedas.
- [ ] Existen estructuras de generación de recursos.
- [ ] Las estructuras económicas están limitadas.
- [ ] Las torretas pueden subir a nivel 2.
- [ ] Las torretas pueden subir a nivel 3.
- [ ] Los cambios visuales de niveles son notorios.
- [ ] El nivel 3 está balanceado.
- [ ] Existen 10 waves.
- [ ] Existe modo Normal.
- [ ] Existe modo Difícil.
- [ ] El modo difícil bloquea algunas casillas.
- [ ] El modo difícil tiene menos recursos.
- [ ] Existe modo Campaña.
- [ ] Existen múltiples mapas.
- [ ] Los layouts cambian entre mapas.
- [ ] Las misiones se desbloquean progresivamente.
- [ ] El progreso se guarda.
- [ ] Victoria funciona.
- [ ] Derrota funciona.
- [ ] Reinicio funciona.
- [ ] Pausa funciona.
- [ ] El juego funciona en Chrome.
- [ ] El juego funciona en Edge.
- [ ] El juego funciona en Firefox.
- [ ] No existen errores en consola.
- [ ] El juego mantiene un rendimiento aceptable.
- [ ] El proyecto puede publicarse como sitio web estático.

---

# 65. Visión final

El producto final debe sentirse como un pequeño videojuego independiente de Tower Defense.

La experiencia ideal:

```text
ABRIR WEBSITE
      ↓
MENÚ PRINCIPAL
      ↓
CAMPAIGN / QUICK GAME
      ↓
SELECCIONAR DIFICULTAD
      ↓
MAPA
      ↓
CONSTRUIR TORRES
      ↓
CONSTRUIR GENERADORES
      ↓
INICIAR WAVE
      ↓
COMBATE
      ↓
GANAR MONEDAS
      ↓
MEJORAR TORRES
      ↓
NUEVA WAVE
      ↓
MÁS DIFICULTAD
      ↓
VICTORIA / DERROTA
```

El resultado debe ser:

**Simple de entender, estratégico, visualmente atractivo, rejugable y fácil de ampliar.**
