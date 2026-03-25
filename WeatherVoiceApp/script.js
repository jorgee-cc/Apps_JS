/**
 * Aplicación de Clima por Voz
 *
 * Esta aplicación permite a los usuarios obtener información meteorológica
 * utilizando comandos de voz. Utiliza las APIs de SpeechRecognition para
 * reconocimiento de voz, Geolocation para obtener la ubicación GPS, y
 * Open-Meteo API para consultar datos meteorológicos.
 *
 * Funcionalidades principales:
 * - Reconocimiento de voz en español
 * - Obtención automática de ubicación GPS
 * - Consulta de datos meteorológicos en tiempo real
 * - Interfaz visual moderna y responsiva
 * - Manejo de errores y estados de carga
 */

// ─── Variables Globales ──────────────────────────────────────────────

/**
 * Instancia del objeto SpeechRecognition para manejar el reconocimiento de voz
 * @type {SpeechRecognition|null}
 */
let recognitionInstance = null;

/**
 * Estado que indica si actualmente se está escuchando voz del usuario
 * @type {boolean}
 */
let isListening = false;

/**
 * Mapa de códigos WMO (World Meteorological Organization) a emojis y descripciones
 * Los códigos WMO son estándares internacionales para describir condiciones climáticas
 * @type {Object.<number, [string, string]>}
 */
const wmoCodes = {
  0: ['☀️', 'Despejado'],           // Cielo completamente despejado
  1: ['🌤️', 'Mayormente despejado'], // Alguna nubosidad, pero mayormente despejado
  2: ['⛅', 'Parcialmente nublado'],   // Nubes dispersas
  3: ['☁️', 'Nublado'],               // Cielo completamente nublado
  45: ['🌫️', 'Niebla'],              // Niebla
  48: ['🌫️', 'Niebla engelante'],    // Niebla con riesgo de hielo
  51: ['🌦️', 'Llovizna leve'],       // Llovizna ligera
  53: ['🌦️', 'Llovizna moderada'],   // Llovizna moderada
  55: ['🌧️', 'Llovizna intensa'],    // Llovizna intensa
  61: ['🌧️', 'Lluvia leve'],         // Lluvia ligera
  63: ['🌧️', 'Lluvia moderada'],     // Lluvia moderada
  65: ['🌧️', 'Lluvia fuerte'],       // Lluvia fuerte
  71: ['🌨️', 'Nevada leve'],         // Nevada ligera
  73: ['❄️', 'Nevada moderada'],     // Nevada moderada
  75: ['❄️', 'Nevada intensa'],      // Nevada intensa
  80: ['🌦️', 'Chubascos'],           // Chubascos ligeros
  81: ['🌧️', 'Chubascos fuertes'],   // Chubascos moderados
  82: ['⛈️', 'Chubascos violentos'], // Chubascos intensos
  95: ['⛈️', 'Tormenta'],            // Tormenta eléctrica
  96: ['⛈️', 'Tormenta con granizo'], // Tormenta con granizo pequeño
  99: ['⛈️', 'Tormenta severa']      // Tormenta severa con granizo grande
};

// ─── Funciones de Inicialización ──────────────────────────────────────

/**
 * Inicializa el reconocimiento de voz configurando todos los event listeners
 * y parámetros necesarios para el funcionamiento correcto.
 *
 * @returns {SpeechRecognition|null} Instancia configurada del reconocimiento de voz o null si no es soportado
 */
function initializeSpeechRecognition() {
  // Verificar compatibilidad con SpeechRecognition API
  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Si el navegador no soporta la API, mostrar error y deshabilitar funcionalidad
  if (!SpeechRecognitionAPI) {
    updateStatus('❌ Tu navegador no soporta SpeechRecognition. Usa Chrome.', 'error');
    document.getElementById('micBtn').disabled = true;
    return null;
  }

  // Crear nueva instancia del reconocimiento de voz
  const recognition = new SpeechRecognitionAPI();

  // Configurar parámetros del reconocimiento
  recognition.lang = 'es-ES';           // Idioma español de España
  recognition.continuous = false;       // No continuo (se detiene después de cada frase)
  recognition.interimResults = true;    // Permitir resultados intermedios para feedback en tiempo real

  // ─── Event Listeners del Reconocimiento de Voz ──────────────────────

  /**
   * Evento que se dispara cuando comienza el reconocimiento de voz
   * Actualiza la interfaz para mostrar que está escuchando
   */
  recognition.onstart = () => {
    isListening = true;                          // Marcar estado como escuchando
    updateMicrophoneUI(true);                   // Actualizar UI del micrófono
    updateStatus('🎙️ Escuchando...', 'loading'); // Mostrar mensaje de estado
  };

  /**
   * Evento que se dispara cuando se obtienen resultados del reconocimiento
   * Procesa tanto resultados intermedios como finales
   */
  recognition.onresult = (event) => {
    // Convertir resultados a texto único concatenando todos los resultados
    const transcript = Array.from(event.results)
      .map(result => result[0].transcript)
      .join('');

    // Actualizar la interfaz con el texto reconocido
    document.getElementById('transcriptText').textContent = transcript;
    document.getElementById('transcriptBox').classList.add('active');

    // Si es un resultado final, procesar el comando de voz
    if (event.results[event.results.length - 1].isFinal) {
      processVoiceCommand(transcript.toLowerCase().trim());
    }
  };

  /**
   * Evento que se dispara cuando ocurre un error en el reconocimiento
   * Maneja diferentes tipos de errores con mensajes apropiados
   */
  recognition.onerror = (event) => {
    stopListening(); // Detener el reconocimiento

    // Mapa de mensajes de error específicos para diferentes tipos de error
    const errorMessages = {
      'not-allowed': 'Permiso de micrófono denegado.',
      'no-speech': 'No se detectó voz. Intenta de nuevo.',
      'network': 'Error de red en reconocimiento de voz.'
    };

    // Mostrar mensaje de error apropiado o genérico
    updateStatus('⚠️ ' + (errorMessages[event.error] || `Error: ${event.error}`), 'error');
  };

  /**
   * Evento que se dispara cuando el reconocimiento termina automáticamente
   * Puede ocurrir por timeout, error, o fin natural del habla
   */
  recognition.onend = () => {
    stopListening(); // Resetear estado interno
  };

  return recognition; // Retornar instancia configurada
}

// ─── Funciones de Control del Micrófono ──────────────────────────────

/**
 * Alterna entre iniciar y detener el reconocimiento de voz
 * Función principal llamada por el botón del micrófono
 */
function toggleListening() {
  // Si no hay instancia de reconocimiento, intentar inicializarla
  if (!recognitionInstance) {
    recognitionInstance = initializeSpeechRecognition();
  }

  // Si aún no hay instancia válida, salir
  if (!recognitionInstance) return;

  // Alternar entre iniciar o detener el reconocimiento
  if (isListening) {
    recognitionInstance.stop(); // Detener reconocimiento activo
  } else {
    // Preparar interfaz para nuevo reconocimiento
    document.getElementById('transcriptText').textContent = '—';
    document.getElementById('transcriptBox').classList.remove('active');
    hideErrorMessage(); // Ocultar errores anteriores

    // Iniciar reconocimiento de voz
    recognitionInstance.start();
  }
}

/**
 * Detiene el reconocimiento de voz y resetea el estado interno
 * Función auxiliar llamada desde varios puntos del código
 */
function stopListening() {
  isListening = false;        // Marcar como no escuchando
  updateMicrophoneUI(false);  // Actualizar interfaz del micrófono
}

/**
 * Actualiza la interfaz del botón del micrófono según el estado de escucha
 *
 * @param {boolean} isActive - true si está escuchando, false si no
 */
function updateMicrophoneUI(isActive) {
  const micButton = document.getElementById('micBtn');
  const micIcon = document.getElementById('micIcon');
  const micLabel = document.getElementById('micLabel');

  // Aplicar clase CSS para estado activo/inactivo
  micButton.classList.toggle('listening', isActive);

  // Cambiar ícono según estado
  micIcon.textContent = isActive ? '⏹️' : '🎙️';

  // Actualizar texto de la etiqueta
  micLabel.textContent = isActive
    ? 'Escuchando… (pulsa para parar)'
    : 'Pulsa para hablar';
}

// ─── Funciones de Procesamiento de Voz ───────────────────────────────

/**
 * Procesa el texto reconocido y determina si es un comando válido para clima
 * Busca palabras clave relacionadas con consultas meteorológicas
 *
 * @param {string} text - Texto reconocido en minúsculas y sin espacios extra
 */
function processVoiceCommand(text) {
  // Lista de palabras clave que activan la consulta del clima
  const weatherKeywords = [
    'clima', 'tiempo', 'temperatura', 'meteorolog',
    'llueve', 'calor', 'frío'
  ];

  // Verificar si el texto contiene alguna palabra clave
  const containsWeatherKeyword = weatherKeywords.some(keyword =>
    text.includes(keyword)
  );

  if (containsWeatherKeyword) {
    // Si es un comando válido, obtener datos del clima
    fetchWeatherData();
  } else {
    // Si no se reconoce el comando, mostrar mensaje de ayuda
    updateStatus('⚠️ No entendí. Di "¿cuál es el clima?" o "qué tiempo hace".', 'error');
  }
}

// ─── Funciones de Obtención de Datos del Clima ──────────────────────

/**
 * Inicia el proceso de obtención de datos meteorológicos
 * Primero obtiene la ubicación GPS, luego consulta la API del clima
 */
function fetchWeatherData() {
  // Verificar soporte de geolocalización
  if (!navigator.geolocation) {
    showErrorMessage('navigator.geolocation no está disponible en este navegador.');
    return;
  }

  // Mostrar mensaje de carga mientras se obtiene ubicación
  updateStatus('<span class="spinner"></span>Obteniendo ubicación GPS...', 'loading');

  // Solicitar posición GPS con configuración optimizada
  navigator.geolocation.getCurrentPosition(
    // Callback de éxito - procesar posición obtenida
    (position) => {
      // Extraer y formatear coordenadas
      const latitude = position.coords.latitude.toFixed(4);
      const longitude = position.coords.longitude.toFixed(4);

      // Actualizar interfaz con coordenadas
      updateStatus('<span class="spinner"></span>Consultando Open-Meteo API...', 'loading');
      document.getElementById('locCoords').textContent = `${latitude}°N, ${longitude}°E`;

      // Realizar consulta a la API meteorológica
      queryWeatherAPI(latitude, longitude);
    },

    // Callback de error - manejar errores de geolocalización
    (error) => {
      // Mapa de mensajes de error para diferentes códigos de error
      const geolocationErrors = {
        1: 'Permiso de geolocalización denegado por el usuario.',
        2: 'Posición no disponible (sin señal GPS).',
        3: 'Tiempo de espera agotado al obtener la ubicación.'
      };

      // Mostrar error específico o genérico
      showErrorMessage(`Error de geolocalización:\n${geolocationErrors[error.code] || error.message}`);
      updateStatus('❌ No se pudo obtener la ubicación.', 'error');
    },

    // Opciones de configuración para la geolocalización
    {
      timeout: 10000,        // Timeout de 10 segundos
      enableHighAccuracy: true // Solicitar máxima precisión posible
    }
  );
}

/**
 * Consulta la API Open-Meteo con las coordenadas proporcionadas
 *
 * @param {string} latitude - Latitud formateada con 4 decimales
 * @param {string} longitude - Longitud formateada con 4 decimales
 */
async function queryWeatherAPI(latitude, longitude) {
  try {
    // Construir URL de la API con parámetros
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

    // Realizar petición HTTP a la API
    const response = await fetch(apiUrl);

    // Verificar que la respuesta sea exitosa
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    }

    // Parsear respuesta JSON
    const weatherData = await response.json();

    // Mostrar datos en la interfaz
    displayWeatherInfo(weatherData.current_weather, latitude, longitude);

  } catch (apiError) {
    // Manejar errores de la API
    showErrorMessage(`Error al consultar la API:\n${apiError.message}`);
    updateStatus('❌ Fallo en la petición a Open-Meteo.', 'error');
  }
}

// ─── Funciones de Visualización de Datos ─────────────────────────────

/**
 * Muestra la información meteorológica en la interfaz de usuario
 * Actualiza todos los elementos relevantes con los datos obtenidos
 *
 * @param {Object} weather - Objeto con datos meteorológicos actuales
 * @param {string} latitude - Latitud de la ubicación
 * @param {string} longitude - Longitud de la ubicación
 */
function displayWeatherInfo(weather, latitude, longitude) {
  // Extraer datos individuales del objeto weather
  const temperature = weather.temperature;
  const windSpeed = weather.windspeed;
  const weatherCode = weather.weathercode;
  const timestamp = weather.time.replace('T', ' '); // Formatear timestamp

  // Obtener emoji y descripción del código WMO
  const [weatherEmoji, description] = wmoCodes[weatherCode] ?? ['🌡️', `Código ${weatherCode}`];

  // Determinar clase CSS para el color de la temperatura
  let temperatureClass = 'temp-mild'; // Por defecto, temperatura templada
  if (temperature <= 5) temperatureClass = 'temp-cold';    // Frío
  if (temperature >= 28) temperatureClass = 'temp-hot';    // Calor

  // Actualizar elementos de la interfaz con los datos
  document.getElementById('weatherEmoji').textContent = weatherEmoji;
  document.getElementById('locName').textContent = `${description}`;

  // Actualizar temperatura con clase de color apropiada
  const temperatureElement = document.getElementById('tempVal');
  temperatureElement.className = `stat-value ${temperatureClass}`;
  temperatureElement.innerHTML = `${temperature}<span class="stat-unit">°C</span>`;

  // Actualizar velocidad del viento
  document.getElementById('windVal').innerHTML = `${windSpeed}<span class="stat-unit">km/h</span>`;

  // Actualizar código WMO
  document.getElementById('codeVal').innerHTML = `${weatherCode}<span class="stat-unit" style="font-size:0.6rem"> WMO</span>`;

  // Actualizar timestamp (solo la hora)
  document.getElementById('timeVal').textContent = timestamp.split(' ')[1] ?? timestamp;

  // Preparar animación de entrada de la tarjeta
  hideErrorMessage(); // Ocultar errores previos
  const weatherCard = document.getElementById('weatherCard');
  weatherCard.style.display = 'block'; // Mostrar elemento

  // Usar requestAnimationFrame para asegurar que el elemento esté visible antes de animar
  requestAnimationFrame(() => {
    weatherCard.classList.add('visible'); // Activar animación CSS
  });

  // Mostrar mensaje de éxito con coordenadas
  updateStatus(`✅ Clima obtenido — lat ${latitude}, lon ${longitude}`, 'success');
}

// ─── Funciones de Manejo de Estados y Errores ────────────────────────

/**
 * Actualiza el mensaje de estado en la interfaz
 *
 * @param {string} htmlContent - Contenido HTML del mensaje (puede incluir elementos como spinner)
 * @param {string} statusType - Tipo de estado: 'error', 'success', 'loading', o vacío para normal
 */
function updateStatus(htmlContent, statusType = '') {
  const statusElement = document.getElementById('status');
  statusElement.innerHTML = htmlContent;           // Insertar HTML (permite elementos como spinner)
  statusElement.className = 'status ' + statusType; // Aplicar clase CSS apropiada
}

/**
 * Muestra un mensaje de error en la tarjeta de error
 * Oculta automáticamente la tarjeta del clima si está visible
 *
 * @param {string} message - Mensaje de error a mostrar
 */
function showErrorMessage(message) {
  const errorCard = document.getElementById('errorCard');
  errorCard.textContent = message;        // Insertar mensaje de texto
  errorCard.classList.add('visible');     // Mostrar tarjeta de error

  // Ocultar tarjeta del clima si estaba visible
  const weatherCard = document.getElementById('weatherCard');
  weatherCard.classList.remove('visible');

  // Esperar a que termine la animación antes de ocultar completamente
  setTimeout(() => {
    weatherCard.style.display = 'none';
  }, 400); // 400ms coincide con la duración de la transición CSS
}

/**
 * Oculta la tarjeta de error removiendo la clase visible
 */
function hideErrorMessage() {
  document.getElementById('errorCard').classList.remove('visible');
}

// ─── Inicialización de la Aplicación ────────────────────────────────

// Inicializar el reconocimiento de voz al cargar la página
recognitionInstance = initializeSpeechRecognition();