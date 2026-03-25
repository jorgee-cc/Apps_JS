# 🔍 PinchZoom - Touch Gesture App

## Descripción
**PinchZoom** es una aplicación de **prueba de gestos táctiles**, especializada en el gesto de pinch-to-zoom. Permite ampliar y reducir contenido usando dos dedos, demostrando el control preciso de eventos táctiles en la web.

## Características
- 👆 **Gesto Pinch-to-Zoom**: Amplía o reduce con dos dedos
- 🖼️ **Contenido zoomeable**: Imágenes u objetos escalables
- 📏 **Escala en vivo**: Visualización del nivel de zoom
- 🎨 **Interfaz minimalista**: Diseño limpio y moderno
- 📱 **Totalmente responsive**: Optimizado para táctil
- ⚡ **Rendimiento**: Animaciones suaves con requestAnimationFrame
- 🎯 **Controles intuitivos**: Interfaz clara con instrucciones

## Tecnologías
- **HTML5**: Estructura semántica y contenido
- **CSS3**: Estilos con variables CSS y animaciones
- **JavaScript ES6+**: Detección y procesamiento de gestos
- **APIs del navegador**:
  - **Touch Events API**: `touchstart`, `touchmove`, `touchend`
  - **requestAnimationFrame**: Animaciones fluidas
  - **Math**: Cálculos de distancia y escala
- **Fuentes**: Google Fonts (DM Mono, Syne, Clash Display)

## Cómo usar
1. Abre `pinchzoom.html` en tu navegador (recomendado en dispositivo táctil)
2. Visualiza el contenido a escala inicial
3. **Para ampliar**:
   - Coloca dos dedos sobre el contenido
   - Sepáralos (movimiento de pinch abierto)
4. **Para reducir**:
   - Coloca dos dedos sobre el contenido
   - Júntalos (movimiento de pinch cerrado)
5. **Información en vivo**: 
   - Nivel de zoom en el encabezado
   - Modo de depuración disponible

## Archivos
- `pinchzoom.html` - Estructura, estilos y lógica completa (archivo único)

## Requisitos
- Dispositivo con **pantalla táctil**
- Navegador que soporte **Touch Events API**
- Navegadores recomendados:
  - Chrome/Firefox/Edge en Android
  - Safari en iOS

## Detalles técnicos

### Cálculo de distancia de pinch
```
distancia = √[(x2-x1)² + (y2-y1)²]
escala = distancia_actual / distancia_anterior
```

### Eventos utilizados
- `touchstart`: Inicio del gesto
- `touchmove`: Movimiento continuo
- `touchend`: Fin del gesto

### Limitaciones de escala
- Zoom mínimo: ~33%
- Zoom máximo: ~300%
- Límites ajustables en el código

## Casos de uso
- Visualizadores de imágenes
- Mapas interactivos
- Lectores de documentos
- Galerías de fotos
- Ejercicio educativo sobre eventos táctiles

## Notas
- Proyecto educativo: práctica de Touch Events
- Compatible con navegadores modernos
- Mejor experiencia en dispositivos táctiles reales
- Optimizado para rendimiento con requestAnimationFrame
