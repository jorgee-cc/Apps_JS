/* ══════════════════════════════════════════════════════════
   BLOQUE 1: REFERENCIAS A ELEMENTOS DEL DOM
   Se almacenan en constantes para evitar búsquedas repetidas
   ══════════════════════════════════════════════════════════ */

const videoElemento         = document.getElementById('videoElemento');
// Elemento <video> principal: se usa para controlar play, pause, volume y currentTime

const superposicion         = document.getElementById('superposicion');
// Div de la superposición visual sobre el video (icono + etiqueta)

const iconoSuperposicion    = document.getElementById('iconoSuperposicion');
// Div que contiene el emoji grande de la superposición (ej: ▶️, ⏸️)

const etiquetaSuperposicion = document.getElementById('etiquetaSuperposicion');
// Div que contiene el texto descriptivo de la superposición (ej: "Reproduciendo")

const puntoMicrofono        = document.getElementById('puntoMicrofono');
// Círculo indicador del estado del micrófono (gris/verde/rosa)

const elementoEstado        = document.getElementById('estadoMicrofono');
// Div de texto que describe el estado actual del reconocimiento de voz

const rellenoVolumen        = document.getElementById('rellenoVolumen');
// Div que actúa como relleno de la barra de volumen (su width cambia por JS)

const porcentajeVolumen     = document.getElementById('porcentajeVolumen');
// Span que muestra el porcentaje numérico del volumen (ej: "80%")

const elementoHistorial     = document.getElementById('historial');
// Contenedor del historial de acciones ejecutadas

const notificacion          = document.getElementById('notificacion');
// Div de la notificación flotante (toast)

const boton                 = document.getElementById('boton');
// Botón de activar/desactivar el reconocimiento de voz

const cursorInclinacion     = document.getElementById('cursorInclinacion');
// Punto circular que se desplaza en la barra para visualizar la inclinación del dispositivo

/* ══════════════════════════════════════════════════════════
   BLOQUE 2: VARIABLES DE ESTADO
   ══════════════════════════════════════════════════════════ */

let reconocedor             = null;
// Instancia del SpeechRecognition (se crea al pulsar el botón por primera vez)

let reconociendo            = false;
// true cuando el micrófono está activo y escuchando; false cuando está detenido

let enfriamientoInclinacion = false;
// Bandera de cooldown para los gestos: true = en espera, no ejecutar otro gesto todavía

/* ══════════════════════════════════════════════════════════
   BLOQUE 3: mostrarSuperposicion() - Muestra el overlay sobre el video
   ══════════════════════════════════════════════════════════ */

function mostrarSuperposicion(icono, etiqueta, color = 'var(--acento)') {
  // icono:   emoji representando la acción (ej: '▶️')
  // etiqueta: texto descriptivo de la acción (ej: 'Reproduciendo')
  // color:   color del borde y del texto de la etiqueta (por defecto: violeta acento)

  iconoSuperposicion.textContent          = icono;
  // Inserta el emoji como texto en el div del icono de la superposición

  etiquetaSuperposicion.textContent       = etiqueta;
  // Inserta el texto de la etiqueta de la superposición

  etiquetaSuperposicion.style.borderColor = color;
  // Aplica el color al borde de la píldora de texto

  etiquetaSuperposicion.style.color       = color;
  // Aplica el color al texto de la píldora

  superposicion.classList.add('visible');
  // Añade la clase .visible → opacity:1 → la superposición aparece

  clearTimeout(superposicion._temporizador);
  // Cancela cualquier timeout previo para reiniciar el contador de ocultado

  superposicion._temporizador = setTimeout(
    () => superposicion.classList.remove('visible'),
    // Después de 1800ms elimina la clase .visible → la superposición desaparece
    1800
  );
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 4: actualizarVolumen() - Sincroniza la UI con el volumen del video
   ══════════════════════════════════════════════════════════ */

function actualizarVolumen() {
  const porcentaje = Math.round(videoElemento.volume * 100);
  // videoElemento.volume es un valor entre 0.0 y 1.0
  // Se multiplica por 100 y se redondea para obtener el porcentaje entero (ej: 80)

  rellenoVolumen.style.width    = porcentaje + '%';
  // Ajusta el ancho del relleno de la barra de volumen (ej: "80%")

  porcentajeVolumen.textContent = porcentaje + '%';
  // Actualiza el texto numérico del porcentaje (ej: "80%")
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 5: mostrarNotificacion() - Muestra la notificación flotante (toast)
   ══════════════════════════════════════════════════════════ */

let temporizadorNotificacion;
// Variable para almacenar el ID del timeout (permite cancelarlo si se llama de nuevo)

function mostrarNotificacion(mensaje, tipo = 'exitoso') {
  // mensaje: texto a mostrar en la notificación
  // tipo:    clase CSS que determina el color ('exitoso' = verde, 'error' = rosa)

  notificacion.textContent = mensaje;
  // Inserta el mensaje de texto en la notificación

  notificacion.className   = 'visible ' + tipo;
  // Aplica .visible (hace aparecer la notificación) y el tipo de color

  clearTimeout(temporizadorNotificacion);
  // Cancela el timeout anterior si la notificación ya estaba visible

  temporizadorNotificacion = setTimeout(
    () => notificacion.className = '',
    // Después de 2600ms limpia todas las clases → la notificación desaparece
    2600
  );
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 6: agregarHistorial() - Añade una entrada al historial de comandos
   ══════════════════════════════════════════════════════════ */

function agregarHistorial(mensaje, tipo = '') {
  // mensaje: texto del registro (ej: '▶ Reproducir')
  // tipo:    clase CSS ('exitoso' = verde, 'error' = rosa, '' = gris/atenuado)

  const ahora = new Date().toLocaleTimeString('es', {
    hour12:  false,    // Formato 24 horas (sin AM/PM)
    hour:    '2-digit', // Hora con dos dígitos (ej: "09")
    minute:  '2-digit', // Minutos con dos dígitos
    second:  '2-digit'  // Segundos con dos dígitos
  });
  // Genera un string de tiempo en formato "HH:MM:SS" (ej: "14:32:05")

  const elemento = document.createElement('div');
  // Crea un nuevo div para la entrada del historial

  elemento.className = 'entrada ' + tipo;
  // Asigna la clase base 'entrada' más el tipo de estado (exitoso/error/'')

  elemento.innerHTML = `<span class="marca">${ahora}</span>${mensaje}`;
  // Inserta el timestamp en un <span class="marca"> (atenuado) seguido del mensaje

  elementoHistorial.prepend(elemento);
  // Inserta la nueva entrada AL INICIO del historial (mensajes más recientes arriba)

  while (elementoHistorial.children.length > 35) elementoHistorial.lastChild.remove();
  // Limita el historial a 35 entradas: elimina la más antigua (último hijo) si se supera
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 7: resaltarComando() - Resalta temporalmente un comando en la lista
   ══════════════════════════════════════════════════════════ */

function resaltarComando(identificador) {
  // identificador: id del elemento <li> a resaltar (ej: 'cmdReproducir')

  document.querySelectorAll('.listaComandos li').forEach(
    elemento => elemento.classList.remove('activo')
  );
  // Elimina la clase .activo de TODOS los items de la lista (resetea estado previo)

  const elementoComando = document.getElementById(identificador);
  // Busca el <li> específico del comando ejecutado

  if (elementoComando) {
    elementoComando.classList.add('activo');
    // Añade .activo → fondo violeta + borde destacado

    setTimeout(() => elementoComando.classList.remove('activo'), 1200);
    // Después de 1200ms elimina el resaltado (efecto flash temporal)
  }
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 8: pronunciar() - Síntesis de voz (Text-to-Speech)
   ══════════════════════════════════════════════════════════ */

function pronunciar(texto) {
  if (!window.speechSynthesis) return;
  // Comprueba si la API de síntesis de voz está disponible; si no, sale de la función

  const enunciado   = new SpeechSynthesisUtterance(texto);
  // Crea un objeto de enunciado con el texto que se va a pronunciar

  enunciado.lang    = 'es-ES';
  // Idioma: español de España (afecta la pronunciación y el acento del sintetizador)

  enunciado.rate    = 1.1;
  // Velocidad de habla: ligeramente más rápido que el valor normal (1.0)

  enunciado.pitch   = 1;
  // Tono de voz: normal (1.0, rango de 0 a 2)

  window.speechSynthesis.cancel();
  // Cancela cualquier síntesis en curso antes de iniciar la nueva (evita solapamiento)

  window.speechSynthesis.speak(enunciado);
  // Encola y reproduce el enunciado en el sintetizador de voz
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 9: FUNCIONES DE COMANDOS - Acciones del reproductor de video
   ══════════════════════════════════════════════════════════ */

function comandoReproducir() {
  videoElemento.play();
  // Inicia o reanuda la reproducción del video

  mostrarSuperposicion('▶️', 'Reproduciendo');
  // Superpone el icono ▶️ con la etiqueta "Reproduciendo" en color violeta (por defecto)

  resaltarComando('cmdReproducir');
  // Resalta el item "Reproducir" en la lista de comandos

  agregarHistorial('▶ Reproducir', 'exitoso');
  // Añade una entrada verde al historial

  pronunciar('Reproduciendo');
  // Pronuncia "Reproduciendo" en voz alta como confirmación
}

function comandoPausar() {
  videoElemento.pause();
  // Pausa la reproducción del video

  mostrarSuperposicion('⏸️', 'Pausado', 'var(--acento2)');
  // Superposición con color rosa (acento2) para diferenciar visualmente la pausa del play

  resaltarComando('cmdPausar');
  // Resalta "Pausar" en la lista

  agregarHistorial('⏸ Pausar', 'exitoso');
  // Entrada verde en el historial

  pronunciar('Pausado');
  // Pronuncia "Pausado" como confirmación
}

function comandoSubirVolumen() {
  videoElemento.volume = Math.min(1, videoElemento.volume + 0.2);
  // Incrementa el volumen en 0.2 (20%). Math.min(1, ...) evita superar el máximo permitido (1.0)

  const porcentaje = Math.round(videoElemento.volume * 100);
  // Calcula el porcentaje del nuevo volumen para mostrar en la UI y pronunciar

  mostrarSuperposicion('🔊', `Volumen ${porcentaje}%`);
  // Superposición con el nuevo porcentaje de volumen

  resaltarComando('cmdSubir');
  // Resalta "Subir" en la lista

  actualizarVolumen();
  // Actualiza la barra visual y el texto numérico del volumen

  agregarHistorial(`🔊 Volumen → ${porcentaje}%`, 'exitoso');
  // Registra el cambio en el historial

  pronunciar(`Volumen ${porcentaje} por ciento`);
  // Pronuncia el nuevo nivel de volumen (ej: "Volumen 80 por ciento")
}

function comandoBajarVolumen() {
  videoElemento.volume = Math.max(0, videoElemento.volume - 0.2);
  // Reduce el volumen en 0.2 (20%). Math.max(0, ...) evita valores negativos

  const porcentaje = Math.round(videoElemento.volume * 100);
  // Calcula el porcentaje actual tras la reducción

  mostrarSuperposicion('🔉', `Volumen ${porcentaje}%`, 'var(--acento2)');
  // Superposición rosa para indicar reducción

  resaltarComando('cmdBajar');
  // Resalta "Bajar" en la lista

  actualizarVolumen();
  // Sincroniza la barra y el texto de volumen

  agregarHistorial(`🔉 Volumen → ${porcentaje}%`, 'exitoso');
  // Registro en el historial

  pronunciar(`Volumen ${porcentaje} por ciento`);
  // Pronuncia el nuevo nivel
}

function comandoSaltar(segundos) {
  // segundos: cantidad de tiempo a avanzar (positivo) o retroceder (negativo)

  videoElemento.currentTime = Math.max(
    0,
    Math.min(videoElemento.duration || 0, videoElemento.currentTime + segundos)
  );
  // Actualiza la posición del video:
  // - Math.min(duration||0, ...): no superar la duración total (||0 evita NaN si aún no cargó)
  // - Math.max(0, ...): no ir a tiempo negativo

  const direccion     = segundos > 0 ? '⏩' : '⏪';
  // Elige el emoji según la dirección: avanzar (⏩) o retroceder (⏪)

  const etiquetaSalto = segundos > 0 ? `+${segundos}s` : `${segundos}s`;
  // Formatea la etiqueta del salto: "+10s" si avanza, "-10s" si retrocede

  mostrarSuperposicion(
    direccion,
    etiquetaSalto,
    segundos > 0 ? 'var(--acento)' : 'var(--acento2)'
  );
  // Superposición violeta si avanza, rosa si retrocede

  agregarHistorial(`${direccion} Salto ${etiquetaSalto}`, 'exitoso');
  // Registra el salto en el historial (ej: "⏩ Salto +10s")
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 10: procesarTranscripcion() - Interpreta el texto reconocido por voz
   ══════════════════════════════════════════════════════════ */

function procesarTranscripcion(transcripcion) {
  // transcripcion: texto devuelto por el motor de reconocimiento (ej: "reproducir")

  const textoNormalizado = transcripcion.toLowerCase().trim();
  // Normaliza: convierte a minúsculas y elimina espacios al inicio/final
  // Esto hace el reconocimiento flexible (ignora mayúsculas y espacios extra)

  elementoEstado.innerHTML = `Escuchado: <b>"${transcripcion}"</b>`;
  // Muestra el texto reconocido en la barra de estado para dar feedback visual al usuario

  if (/reprod|play|iniciar|start/.test(textoNormalizado)) { comandoReproducir();   return; }
  // Si el texto contiene "reprod"(ucir), "play", "iniciar" o "start" → ejecuta reproducir
  // .test() devuelve true si la expresión regular coincide con alguna parte del texto

  if (/paus|detener|stop/.test(textoNormalizado))          { comandoPausar();       return; }
  // Si contiene "paus"(ar/a), "detener" o "stop" → ejecuta pausar

  if (/sub|sube|más vol|aument/.test(textoNormalizado))    { comandoSubirVolumen(); return; }
  // Si contiene "sub"(ir/e), "más vol"(umen) o "aument"(ar) → sube el volumen

  if (/baj|baje|menos vol|reduc/.test(textoNormalizado))   { comandoBajarVolumen(); return; }
  // Si contiene "baj"(ar/e), "menos vol"(umen) o "reduc"(ir) → baja el volumen

  /* Ninguna expresión coincidió: comando no reconocido */
  mostrarSuperposicion('❓', 'Comando no reconocido', '#ffd93d');
  // Superposición amarilla con interrogante para indicar que no se entendió

  mostrarNotificacion(`❓ No entendí: "${transcripcion}"`, 'error');
  // Notificación rosa con el texto que no fue reconocido

  agregarHistorial(`✗ No reconocido: "${transcripcion}"`, 'error');
  // Entrada roja/rosa en el historial

  pronunciar(`No reconocí el comando ${transcripcion}. Intenta: reproducir, pausar, subir o bajar`);
  // Guía en voz alta al usuario con los comandos disponibles
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 11: construirReconocedor() - Crea y configura la instancia SpeechRecognition
   ══════════════════════════════════════════════════════════ */

function construirReconocedor() {
  const ClaseReconocimientoVoz = window.SpeechRecognition || window.webkitSpeechRecognition;
  // La API está disponible de forma estándar (SpeechRecognition) o con prefijo webkit
  // (usado por Chrome y Edge). Se toma la que esté disponible en el navegador actual.

  if (!ClaseReconocimientoVoz) {
    mostrarNotificacion('❌ Usa Chrome o Edge', 'error');
    // Informa al usuario que su navegador no es compatible (Firefox no lo soporta aún)

    agregarHistorial('SpeechRecognition no disponible', 'error');
    // Registra el error en el historial

    return null;
    // Devuelve null para que el código que llama sepa que la construcción falló
  }

  const instancia         = new ClaseReconocimientoVoz();
  // Crea una nueva instancia del reconocedor de voz

  instancia.lang            = 'es-ES';
  // Idioma de reconocimiento: español de España

  instancia.continuous      = true;
  // true: el reconocedor NO para tras detectar una frase; sigue escuchando indefinidamente

  instancia.interimResults  = false;
  // false: solo procesa resultados FINALES (no texto provisional mientras se habla)

  instancia.maxAlternatives = 1;
  // Devuelve solo la alternativa más probable (no múltiples opciones)

  /* ── Evento: el reconocedor ha iniciado correctamente ── */
  instancia.onstart = () => {
    reconociendo = true;
    // Actualiza la variable de estado global a "escuchando"

    puntoMicrofono.className  = 'puntoMicrofono activo';
    // Cambia el punto indicador a verde parpadeante

    elementoEstado.innerHTML  = '🎙️ Escuchando…';
    // Actualiza el texto de estado de la barra

    boton.textContent         = '⏹ Detener Reconocimiento';
    // Cambia el texto del botón para indicar que se puede detener

    agregarHistorial('Reconocimiento iniciado', 'exitoso');
    // Registro verde en el historial

    mostrarNotificacion('🎙️ Micrófono activo', 'exitoso');
    // Notificación verde de confirmación
  };

  /* ── Evento: el reconocedor se ha detenido ── */
  instancia.onend = () => {
    if (reconociendo) {
      try { instancia.start(); } catch (evento) {}
      // Si reconociendo sigue siendo true, el corte fue involuntario (el navegador
      // detiene el reconocedor tras silencio prolongado). Se reinicia automáticamente.
      // try/catch porque instancia.start() puede lanzar error si ya está en ejecución.
    } else {
      // Si reconociendo es false, el usuario detuvo el reconocimiento manualmente
      puntoMicrofono.className = 'puntoMicrofono';
      // Restaura el punto a su estado inicial gris (inactivo)

      elementoEstado.innerHTML = 'Reconocimiento detenido';
      // Actualiza el texto de la barra de estado

      boton.textContent        = '🎙️ Activar Reconocimiento de Voz';
      // Restaura el texto original del botón
    }
  };

  /* ── Evento: error en el reconocedor ── */
  instancia.onerror = evento => {
    if (evento.error === 'no-speech') return;
    // 'no-speech' ocurre cuando el micrófono está activo pero no detecta voz.
    // Se ignora porque es habitual durante silencios y no es un error grave.

    puntoMicrofono.className = 'puntoMicrofono error';
    // Cambia el punto a rosa para indicar un error

    agregarHistorial(`Error mic: ${evento.error}`, 'error');
    // Registra el tipo de error en el historial

    if (evento.error === 'not-allowed') {
      // El usuario denegó el permiso del micrófono (o está bloqueado en el navegador)
      mostrarNotificacion('❌ Permiso denegado', 'error');
      // Notificación rosa informando del rechazo

      reconociendo = false;
      // Cancela el estado de escucha ya que no se puede continuar sin permiso
    }
  };

  /* ── Evento: resultado de reconocimiento disponible ── */
  instancia.onresult = evento => {
    const ultimoResultado = evento.results[evento.results.length - 1];
    // evento.results es un SpeechRecognitionResultList (array de resultados acumulados)
    // Se toma el último elemento (el más reciente en esta sesión continua)

    if (ultimoResultado.isFinal) procesarTranscripcion(ultimoResultado[0].transcript);
    // isFinal: true solo cuando el reconocedor ha confirmado el texto como definitivo
    // ultimoResultado[0]: primera (y única, por maxAlternatives=1) alternativa del resultado
    // .transcript: el texto reconocido como string que se pasa a procesarTranscripcion()
  };

  return instancia;
  // Devuelve el objeto SpeechRecognition completamente configurado y listo para usar
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 12: EVENT LISTENER del botón de activación del micrófono
   ══════════════════════════════════════════════════════════ */

boton.addEventListener('click', () => {
  if (!reconocedor) reconocedor = construirReconocedor();
  // Si todavía no existe una instancia del reconocedor, la crea en este momento

  if (!reconocedor) return;
  // Si construirReconocedor() devolvió null (navegador incompatible), no hace nada más

  if (reconociendo) {
    // Si ya está escuchando → detener
    reconociendo = false;
    // Primero marca como NO escuchando para que onend no intente reiniciar
    reconocedor.stop();
    // Detiene el reconocedor (disparará el evento onend)
  } else {
    // Si está detenido → iniciar
    reconociendo = true;
    try {
      reconocedor.start();
      // Inicia el reconocedor (disparará el evento onstart)
    } catch (evento) {
      // Puede fallar si la instancia está en un estado inválido (ej: ya iniciada)
      reconocedor = construirReconocedor();
      // Crea una instancia nueva y limpia
      reconocedor && reconocedor.start();
      // La inicia solo si construirReconocedor() no devolvió null
    }
  }
});

/* ══════════════════════════════════════════════════════════
   BLOQUE 13: GESTOS DE INCLINACIÓN (DeviceOrientation API)
   ══════════════════════════════════════════════════════════ */

const UMBRAL_INCLINACION = 20;
// Umbral en grados: el dispositivo debe inclinarse más de 20° para activar un comando.
// Evita activaciones accidentales por movimientos pequeños e involuntarios.

function alOrientar(evento) {
  // evento: DeviceOrientationEvent con propiedades alpha, beta, gamma
  // gamma representa la rotación lateral del dispositivo (rango: −90° a +90°)
  // · 0°: dispositivo en vertical sin inclinación lateral
  // · Positivo: inclinado hacia la derecha
  // · Negativo: inclinado hacia la izquierda

  const gamma      = evento.gamma ?? 0;
  // Obtiene el valor gamma. Si es null o undefined (algunos dispositivos), usa 0 como fallback

  const normalizado = Math.max(0, Math.min(1, (gamma + 90) / 180));
  // Normaliza gamma del rango (−90..+90) al rango (0..1):
  // · (gamma + 90)  → convierte de −90..+90 a 0..180
  // · / 180         → convierte de 0..180 a 0..1
  // · Math.max/min  → recorta al rango exacto 0-1 por si gamma excede ±90°

  cursorInclinacion.style.left = (normalizado * 100) + '%';
  // Mueve el cursor de la barra de inclinación:
  // · normalizado=0   → left:0%   (extremo izquierdo)
  // · normalizado=0.5 → left:50%  (centro, sin inclinación)
  // · normalizado=1   → left:100% (extremo derecho)

  if (!enfriamientoInclinacion) {
    // Solo procesa el gesto si NO está en periodo de cooldown

    if (gamma > UMBRAL_INCLINACION) {
      // Inclinación a la derecha mayor que el umbral → avanzar 10 segundos
      comandoSaltar(10);
      enfriamientoInclinacion = true;
      setTimeout(() => { enfriamientoInclinacion = false; }, 1400);
      // Activa el cooldown por 1400ms para evitar disparos repetidos continuos
    } else if (gamma < -UMBRAL_INCLINACION) {
      // Inclinación a la izquierda mayor que el umbral → retroceder 10 segundos
      comandoSaltar(-10);
      enfriamientoInclinacion = true;
      setTimeout(() => { enfriamientoInclinacion = false; }, 1400);
      // Cooldown de 1400ms
    }
  }
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 14: activarMovimiento() - Solicita permiso y activa el acelerómetro
   ══════════════════════════════════════════════════════════ */

async function activarMovimiento() {
  // Función asíncrona porque requestPermission() devuelve una Promesa (en iOS)

  if (typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function') {
    // Esta rama se ejecuta SOLO en iOS 13+:
    // · Safari en iOS requiere una petición explícita de permiso del usuario
    // · requestPermission es un método estático de la clase DeviceOrientationEvent
    // · Solo existe en iOS; en Android/Chrome no existe, por eso se verifica con typeof

    try {
      const permiso = await DeviceOrientationEvent.requestPermission();
      // Lanza el diálogo de permiso del sistema operativo iOS y espera la respuesta

      if (permiso === 'granted') {
        // El usuario aceptó → registrar el listener del acelerómetro
        window.addEventListener('deviceorientation', alOrientar);
        agregarHistorial('Acelerómetro activo (iOS)', 'exitoso');
      } else {
        agregarHistorial('Permiso acelerómetro denegado', 'error');
        // El usuario rechazó el permiso; los gestos no estarán disponibles
      }
    } catch (evento) {
      agregarHistorial('Error al pedir permiso de acelerómetro', 'error');
      // Ocurre, por ejemplo, si se llama fuera de un evento de usuario (requisito iOS)
    }

  } else if (window.DeviceOrientationEvent) {
    // En Android/Chrome y otros navegadores compatibles: sin necesidad de pedir permiso
    window.addEventListener('deviceorientation', alOrientar);
    agregarHistorial('Acelerómetro listo', 'exitoso');

  } else {
    agregarHistorial('Sin acelerómetro disponible en este dispositivo', 'error');
    // El dispositivo o navegador no soporta la API DeviceOrientation (ej: escritorio sin sensor)
  }
}

/* ══════════════════════════════════════════════════════════
   BLOQUE 15: ATAJOS DE TECLADO - Alternativa de control para escritorio
   ══════════════════════════════════════════════════════════ */

document.addEventListener('keydown', evento => {
  // Escucha todas las pulsaciones de tecla en el documento

  if (evento.target.tagName === 'INPUT') return;
  // Si el foco está en un <input>, no intercepta las teclas para no interferir con la escritura

  const tecla = evento.code;
  // evento.code devuelve el código físico de la tecla, independiente del idioma del teclado

  if (tecla === 'Space') {
    evento.preventDefault();
    // Evita que la barra espaciadora haga scroll en la página
    videoElemento.paused ? comandoReproducir() : comandoPausar();
    // Alterna entre reproducir y pausar según el estado actual del video
  }

  if (tecla === 'ArrowUp') {
    evento.preventDefault();
    // Evita el scroll de página con la flecha arriba
    comandoSubirVolumen();
    // Sube el volumen un 20%
  }

  if (tecla === 'ArrowDown') {
    evento.preventDefault();
    // Evita el scroll de página con la flecha abajo
    comandoBajarVolumen();
    // Baja el volumen un 20%
  }

  if (tecla === 'ArrowRight') {
    evento.preventDefault();
    // Evita el scroll horizontal de la página
    comandoSaltar(10);
    // Avanza 10 segundos en el video
  }

  if (tecla === 'ArrowLeft') {
    evento.preventDefault();
    // Evita el scroll horizontal de la página
    comandoSaltar(-10);
    // Retrocede 10 segundos en el video
  }
});

/* ══════════════════════════════════════════════════════════
   BLOQUE 16: INICIALIZACIÓN al cargar la página
   ══════════════════════════════════════════════════════════ */

actualizarVolumen();
// Inicializa la barra de volumen con el valor predeterminado del video (1.0 = 100%)

activarMovimiento();
// Intenta activar el acelerómetro inmediatamente.
// En iOS puede fallar si no hay un gesto previo del usuario (ver Bloque 17)

agregarHistorial('App lista. Activa el micrófono para controlar por voz.', 'exitoso');
// Mensaje inicial verde en el historial indicando que la aplicación está lista

/* ══════════════════════════════════════════════════════════
   BLOQUE 17: FALLBACK iOS para el permiso del acelerómetro
   ══════════════════════════════════════════════════════════ */

document.addEventListener('click', async () => {
  // En iOS, requestPermission() DEBE invocarse como respuesta directa a un gesto del usuario.
  // Si activarMovimiento() falló en la inicialización por esa razón, este listener
  // intenta obtener el permiso aprovechando el primer click del usuario.

  if (!window._listenerMovimientoRegistrado &&
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function') {
    // window._listenerMovimientoRegistrado: bandera personalizada para saber si ya se
    //   registró el listener del acelerómetro con éxito (evita duplicados)
    // Las otras condiciones verifican que estamos en iOS con la API disponible

    try {
      const permiso = await DeviceOrientationEvent.requestPermission();
      // Solicita el permiso del acelerómetro aprovechando el contexto del click

      if (permiso === 'granted') {
        window.addEventListener('deviceorientation', alOrientar);
        // Registra el listener del acelerómetro ahora que se tiene el permiso

        window._listenerMovimientoRegistrado = true;
        // Marca que el listener está activo para evitar registrarlo dos veces
      }
    } catch (evento) {
      // Error silenciado: si falla, los gestos simplemente no estarán disponibles
    }
  }
}, { once: true });
// { once: true }: el listener se auto-elimina tras la primera ejecución.
// Solo necesita ejecutarse en el primer click del usuario; después ya no es necesario.
