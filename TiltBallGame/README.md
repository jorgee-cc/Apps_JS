# 🎮 TiltBall - Accelerometer Game

## Descripción
**TiltBall** es un juego interactivo basado en el **acelerómetro del dispositivo**. Inclina tu móvil o dispositivo para mover una bola por la pantalla, alcanza los objetivos y consigue la máxima puntuación en 30 segundos.

## Características
- 📱 **Control por acelerómetro**: Físicas realistas basadas en inclinación
- ⏱️ **Modo contra reloj**: 30 segundos para conseguir puntos
- ⭐ **Objetivos dinámicos**: Alcanza las estrellas objetivo
- ❤️ **Sistema de vidas**: Pierdes vidas al fallar (comienza con 3)
- 📊 **Panel de datos en vivo**: Muestra pitch, roll, tiempo y puntuación
- 🎨 **Interfaz de juego**: Efectos visuales y animaciones
- 📈 **Puntuación**: Sistema de puntos por objetivos alcanzados

## Tecnologías
- **HTML5**: Canvas y estructura del juego
- **CSS3**: Estilos y animaciones
- **JavaScript ES6+**: Motor de juego
- **APIs del navegador**:
  - **DeviceOrientation API**: Lectura de acelerómetro
  - **Canvas API**: Renderizado de gráficos
  - **requestAnimationFrame**: Loop de animación
- **Fuentes**: Google Fonts (Space Mono, Bebas Neue)

## Cómo usar
1. Abre `acelerometro.html` en tu navegador (mejor en dispositivo móvil físico)
2. Autoriza el acceso a los sensores de movimiento
3. Verás la pantalla de inicio con controles
4. Presiona para comenzar
5. **Inclina el dispositivo** para mover la bola:
   - Inclina adelante/atrás (pitch) para mover verticalmente
   - Inclina derecha/izquierda (roll) para mover horizontalmente
6. **Objetivo**: Lleva la bola a las estrellas (⭐) para ganar puntos
7. El juego dura 30 segundos, ¡consigue la máxima puntuación!

## Archivos
- `acelerometro.html` - Estructura y lógica del juego completa
- `script.js` - Motor de juego y física
- `styles.css` - Estilos y animaciones

## Requisitos
- Dispositivo móvil con **acelerómetro/sensor de movimiento**
- Navegador que soporte **DeviceOrientation Event**
- **Permisos de acceso a sensores** del usuario
- Navegadores recomendados:
  - Chrome/Edge en Android
  - Safari en iOS (requiere iOS 13+)

## Datos mostrados
- **Tiempo**: Segundos restantes
- **Pitch (X)**: Inclinación adelante/atrás en grados
- **Roll (Y)**: Inclinación derecha/izquierda en grados
- **Puntos**: Puntuación acumulada

## Dificultad
- Aumenta según la puntuación
- La bola puede acelerar
- Pueden aparecer múltiples objetivos
- Tienes vidas limitadas

## Notas
- Juego educativo sobre APIs de sensores
- Funciona mejor en dispositivos reales (no en simuladores)
- Puede requerir HTTPS en producción
