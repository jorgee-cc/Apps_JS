# 📍 Geolocalizer - Professional Geolocation Tracking

## Descripción
**Geolocalizer** es una plataforma profesional de **seguimiento geográfico y notificaciones** que te alerta cuando te acercas a puntos de interés o destinos previamente establecidos. Utiliza Geolocalización GPS en tiempo real y mapas interactivos para visualizar tu ubicación y calcular distancias con precisión.

## Características
- 🗺️ **Mapa interactivo profesional**: Leaflet.js con tiles de OpenStreetMap
- 📍 **Rastreo GPS en tiempo real**: Seguimiento continuo y preciso de posición
- 🎯 **Múltiples destinos**: Establece y gestiona puntos de interés
- 📏 **Cálculo de distancia**: Distancia en vivo al destino seleccionado
- 🔔 **Sistema de alertas configurable**: Radio de notificación ajustable (50-2000m)
- 📊 **Panel de información detallado**: Coordenadas, distancia y estado
- 🟢 **Indicador de estado GPS**: Visualización clara de conexión
- 🎯 **Interfaz responsive**: Optimizada para desktop y mobile

## Tecnologías
- **HTML5**: Estructura semántica
- **CSS3**: Diseño responsive y animaciones
- **JavaScript ES6+**: Lógica geoespacial
- **Librerías**:
  - **Leaflet.js**: Mapas interactivos
  - **OpenStreetMap**: Tiles de mapas
- **APIs del navegador**:
  - Geolocation API
  - Event listeners

## Cómo usar
1. Abre `geo-notify.html` en tu navegador (recomendado en móvil)
2. Haz clic en "▶ Iniciar GPS" para activar la geolocalización
3. Toca el mapa para establecer tu destino deseado
4. Ajusta el radio de alerta con el slider
5. La app te alertará cuando te acerques al destino dentro del radio

## Archivos
- `geo-notify.html` - Estructura y lógica principal
- `script.js` - Funciones de geolocalización y mapas
- `styles.css` - Estilos y layout responsive

## Requisitos
- Navegador con **Geolocation API**
- **Permisos de ubicación** del usuario
- **Conexión a internet**
- Dispositivo con GPS (ideal en móvil)
- HTTPS en producción (algunos navegadores requieren seguridad)

## Precisión
- La precisión depende del dispositivo y señal GPS
- En interiores puede tener menos precisión
- Radio mínimo de alerta: 50 metros
- Radio máximo: 2000 metros

## Casos de uso
- **Logística**: Monitoreo de personal y flotas en el terreno
- **Seguridad**: Alertas de proximidad y geofencing
- **Agricultura**: Delimitación de zonas de trabajo
- **Turismo**: Guía de puntos de interés
- **Recordatorios**: Notificaciones basadas en ubicación
- **Ejercicio educativo**: Aprendizaje de APIs geoespaciales web
