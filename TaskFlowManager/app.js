// ─── Estado local ────────────────────────────────────────────────────────────

// 1. Declaración de la lista de tareas principal como un array vacío.
let tareas = [];

// 2. Variable para rastrear el filtro actual: 'all' (todas), 'pending' (pendientes) o 'completed' (completadas).
let filtroActual = 'all';

// 3. Almacena el ID de la tarea que se está editando en el modal; null si no hay ninguna.
let idEnEdicion = null;

// 4. Prioridad seleccionada por defecto en el formulario de creación de nuevas tareas.
let prioridadFormulario = 'medium';

// 5. Prioridad seleccionada por defecto dentro del modal de edición.
let prioridadEdicion = 'medium';

// ─── Referencias DOM ─────────────────────────────────────────────────────────

// 6. Referencia al contenedor <ul> o <div> donde se listarán las tarjetas de tareas.
const listaTareas = document.getElementById('task-list');

// 7. Referencia al elemento que se muestra cuando no hay tareas disponibles.
const estadoVacio = document.getElementById('empty-state');

// 8. Campo de entrada de texto para el título de la nueva tarea.
const entradaTitulo = document.getElementById('input-title');

// 9. Campo de texto (textarea) para la descripción de la nueva tarea.
const entradaDescripcion = document.getElementById('input-desc');

// 10. Botón para enviar el formulario y crear la tarea.
const botonAñadir = document.getElementById('btn-add');

// 11. Elemento de texto para mostrar mensajes de error en el formulario principal.
const errorFormulario = document.getElementById('form-error');

// 12. Elemento visual que muestra el número total de tareas existentes.
const estadisticaTotal = document.getElementById('stat-total');

// 13. Elemento visual que muestra cuántas tareas han sido marcadas como hechas.
const estadisticaCompletadas = document.getElementById('stat-done');

// 14. Fondo oscuro semitransparente del modal de edición.
const capaModal = document.getElementById('modal-overlay');

// 15. Botón (usualmente una 'X') para cerrar el modal sin guardar.
const cerrarModal = document.getElementById('modal-close');

// 16. Botón de cancelar dentro del modal.
const cancelarModal = document.getElementById('modal-cancel');

// 17. Botón para guardar los cambios realizados en el modal.
const guardarModal = document.getElementById('modal-save');

// 18. Campo de entrada para editar el título dentro del modal.
const editarTitulo = document.getElementById('edit-title');

// 19. Campo de entrada para editar la descripción dentro del modal.
const editarDescripcion = document.getElementById('edit-desc');

// 20. Elemento de texto para mostrar errores específicos dentro del modal.
const errorEdicion = document.getElementById('edit-error');

// 21. Elemento flotante (toast) para mostrar notificaciones rápidas de éxito.
const notificacionFlotante = document.getElementById('toast');

// 22. Botón para eliminar masivamente todas las tareas que ya estén completadas.
const botonLimpiarCompletadas = document.getElementById('btn-clear-done');

// ─── API ─────────────────────────────────────────────────────────────────────

// 23. Definición de la ruta base del endpoint para las peticiones al servidor.
const RUTA_API = '/api/tasks';

// 24. Función asíncrona genérica para realizar peticiones HTTP Fetch con manejo de errores.
async function peticionApi(url, opciones = {}) {
  // 25. Realiza la llamada fetch combinando las opciones por defecto (JSON) con las recibidas.
  const respuesta = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones,
  });
  // 26. Convierte el cuerpo de la respuesta de JSON a un objeto JavaScript.
  const datos = await respuesta.json();
  // 27. Si la respuesta no tiene un código 2xx, lanza un error con el mensaje del servidor.
  if (!respuesta.ok) throw new Error(datos.error || 'Error desconocido');
  // 28. Devuelve los datos procesados si todo salió bien.
  return datos;
}

// ─── CRUD (Crear, Leer, Actualizar, Borrar) ───────────────────────────────────

// 29. Función para obtener todas las tareas desde el servidor al iniciar.
async function cargarTareas() {
  // 30. Llama a la API, espera los datos y los guarda en el estado local.
  tareas = await peticionApi(RUTA_API);
  // 31. Actualiza la interfaz visual con los nuevos datos.
  renderizar();
}

// 32. Función para registrar una nueva tarea en el sistema.
async function crearTarea() {
  // 33. Obtiene el título y elimina espacios en blanco innecesarios en los extremos.
  const titulo = entradaTitulo.value.trim();
  // 34. Validación: si el título está vacío, muestra un error y detiene la ejecución.
  if (!titulo) { mostrarErrorFormulario('El título no puede estar vacío.'); return; }
  try {
    // 35. Envía la nueva tarea al servidor mediante un método POST.
    const tarea = await peticionApi(RUTA_API, {
      method: 'POST',
      body: JSON.stringify({ title: titulo, description: entradaDescripcion.value, priority: prioridadFormulario }),
    });
    // 36. Añade la tarea recibida del servidor al inicio del array local.
    tareas.unshift(tarea);
    // 37. Limpia el campo de entrada de título.
    entradaTitulo.value = '';
    // 38. Limpia el campo de entrada de descripción.
    entradaDescripcion.value = '';
    // 39. Borra cualquier mensaje de error previo en el formulario.
    mostrarErrorFormulario('');
    // 40. Actualiza la vista.
    renderizar();
    // 41. Muestra una confirmación visual al usuario.
    mostrarNotificacion('✓ Tarea añadida');
  } catch (error) { 
    // 42. En caso de fallo en la red o servidor, muestra el mensaje de error.
    mostrarErrorFormulario(error.message); 
  }
}

// 43. Función para cambiar el estado de 'completada' de una tarea.
async function alternarCompletada(id) {
  // 44. Busca la tarea específica en el array local por su identificador único.
  const tarea = tareas.find(t => t.id === id);
  // 45. Si por alguna razón no se encuentra la tarea, sale de la función.
  if (!tarea) return;
  // 46. Envía una petición PUT para invertir el valor booleano de 'completed'.
  const actualizada = await peticionApi(`${RUTA_API}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ completed: !tarea.completed }),
  });
  // 47. Sincroniza los cambios del servidor con el objeto de la tarea local.
  Object.assign(tarea, actualizada);
  // 48. Refresca la interfaz.
  renderizar();
}

// 49. Función para remover una tarea definitivamente.
async function eliminarTarea(id) {
  // 50. Notifica al servidor que borre el recurso con el ID especificado.
  await peticionApi(`${RUTA_API}/${id}`, { method: 'DELETE' });
  // 51. Filtra el array local para excluir la tarea recién eliminada.
  tareas = tareas.filter(t => t.id !== id);
  // 52. Refresca la interfaz.
  renderizar();
  // 53. Notifica al usuario con un mensaje flotante.
  mostrarNotificacion('✗ Tarea eliminada');
}

// 54. Función para persistir los cambios de una tarea editada en el modal.
async function guardarEdicion() {
  // 55. Captura y limpia el título editado.
  const titulo = editarTitulo.value.trim();
  // 56. Validación: impide guardar si se borró el título.
  if (!titulo) { errorEdicion.textContent = 'El título no puede estar vacío.'; return; }
  try {
    // 57. Envía la actualización al servidor con los nuevos valores de prioridad, título y descripción.
    const actualizada = await peticionApi(`${RUTA_API}/${idEnEdicion}`, {
      method: 'PUT',
      body: JSON.stringify({ title: titulo, description: editarDescripcion.value, priority: prioridadEdicion }),
    });
    // 58. Encuentra la posición de la tarea en nuestro array de estado local.
    const indice = tareas.findIndex(t => t.id === idEnEdicion);
    // 59. Si existe en el array, actualiza sus propiedades con la respuesta del servidor.
    if (indice !== -1) Object.assign(tareas[indice], actualizada);
    // 60. Cierra la ventana emergente de edición.
    cerrarVentanaModal();
    // 61. Refresca la interfaz.
    renderizar();
    // 62. Muestra mensaje de éxito.
    mostrarNotificacion('✎ Tarea actualizada');
  } catch (error) { 
    // 63. Muestra el error específico dentro del modal si la petición falla.
    errorEdicion.textContent = error.message; 
  }
}

// ─── Renderizado (Visualización) ───────────────────────────────────────────────

// 64. Función que devuelve un subconjunto de tareas basado en el filtro activo.
function obtenerTareasFiltradas() {
  // 65. Si el filtro es 'pending', devuelve solo las tareas no completadas.
  if (filtroActual === 'pending')   return tareas.filter(t => !t.completed);
  // 66. Si el filtro es 'completed', devuelve solo las tareas terminadas.
  if (filtroActual === 'completed') return tareas.filter(t => t.completed);
  // 67. Por defecto devuelve la lista completa.
  return tareas;
}

// 68. Función principal para dibujar todos los elementos en la pantalla.
function renderizar() {
  // 69. Obtiene la lista de tareas que deben verse actualmente.
  const visibles = obtenerTareasFiltradas();

  // 70. Actualiza el contador total de tareas, manejando el plural/singular.
  estadisticaTotal.textContent = `${tareas.length} ${tareas.length === 1 ? 'tarea' : 'tareas'}`;
  // 71. Actualiza el contador de cuántas han sido completadas mediante un filtro rápido.
  estadisticaCompletadas.textContent = `${tareas.filter(t => t.completed).length} completadas`;

  // 72. Limpia la lista visual actual eliminando los hijos, excepto el nodo de "estado vacío".
  [...listaTareas.children].forEach(elemento => { if (elemento !== estadoVacio) elemento.remove(); });

  // 73. Muestra u oculta el mensaje de "No hay tareas" dependiendo de si hay elementos visibles.
  estadoVacio.style.display = visibles.length === 0 ? 'flex' : 'none';

  // 74. Recorre cada tarea visible y crea su representación visual (tarjeta).
  visibles.forEach(tarea => {
    // 75. Inyecta la tarjeta generada dentro del contenedor de la lista.
    listaTareas.appendChild(construirTarjeta(tarea));
  });
}

// 76. Función que crea el nodo de HTML (DOM) para representar una tarea individual.
function construirTarjeta(tarea) {
  // 77. Crea el elemento contenedor de la tarjeta.
  const tarjeta = document.createElement('div');
  // 78. Asigna la clase base y añade 'completed' si la tarea está terminada para aplicar estilos CSS.
  tarjeta.className = `task-card${tarea.completed ? ' completed' : ''}`;
  // 79. Guarda la prioridad en un atributo de datos para que el CSS pueda cambiar colores.
  tarjeta.dataset.priority = tarea.priority;

  // 80. Convierte la fecha de creación a un formato legible en español.
  const fecha = new Date(tarea.createdAt).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  // 81. Diccionario para traducir las claves de prioridad a texto amigable.
  const ETIQUETAS = { low: 'Baja', medium: 'Media', high: 'Alta' };

  // 82. Define la estructura interna de la tarjeta usando un template string.
  tarjeta.innerHTML = `
    <input class="task-check" type="checkbox" ${tarea.completed ? 'checked' : ''}
           aria-label="Marcar como completada" />
    <div class="task-body">
      <p class="task-title">${escaparHtml(tarea.title)}</p>
      ${tarea.description ? `<p class="task-desc">${escaparHtml(tarea.description)}</p>` : ''}
      <div class="task-meta">
        <span class="task-badge task-badge--${tarea.priority}">${ETIQUETAS[tarea.priority]}</span>
        <span class="task-date">${fecha}</span>
      </div>
    </div>
    <div class="task-actions">
      <button class="icon-btn btn-edit" title="Editar">✎</button>
      <button class="icon-btn icon-btn--danger btn-delete" title="Eliminar">✕</button>
    </div>
  `;

  // 83. Asigna el evento de cambio al checkbox para marcar como completada.
  tarjeta.querySelector('.task-check').addEventListener('change', () => alternarCompletada(tarea.id));
  // 84. Asigna el evento de clic al botón de lápiz para abrir el editor.
  tarjeta.querySelector('.btn-edit').addEventListener('click',    () => abrirVentanaModal(tarea));
  // 85. Asigna el evento de clic al botón X para borrar la tarea.
  tarjeta.querySelector('.btn-delete').addEventListener('click',  () => eliminarTarea(tarea.id));

  // 86. Devuelve el elemento DOM completo y listo.
  return tarjeta;
}

// ─── Modal (Ventana Emergente) ────────────────────────────────────────────────

// 87. Función para preparar y mostrar el modal con la información de una tarea.
function abrirVentanaModal(tarea) {
  // 88. Setea el ID de la tarea actual en la variable global de edición.
  idEnEdicion      = tarea.id;
  // 89. Rellena el campo de título del modal con el valor actual.
  editarTitulo.value = tarea.title;
  // 90. Rellena la descripción o deja vacío si no tiene ninguna.
  editarDescripcion.value  = tarea.description || '';
  // 91. Limpia cualquier rastro de error de ediciones anteriores.
  errorEdicion.textContent = '';
  // 92. Marca visualmente el botón de prioridad correcto en el modal.
  establecerPrioridadEdicion(tarea.priority);
  // 93. Añade la clase CSS que hace visible el modal mediante transiciones.
  capaModal.classList.add('open');
  // 94. Pone el foco del teclado en el título para facilitar la escritura inmediata.
  editarTitulo.focus();
}

// 95. Función para ocultar el modal y limpiar el rastro de edición.
function cerrarVentanaModal() {
  // 96. Quita la clase CSS de visibilidad.
  capaModal.classList.remove('open');
  // 97. Resetea el ID de edición a null.
  idEnEdicion = null;
}

// 98. Vincula el cierre del modal al pulsar el botón de cerrar (X).
cerrarModal.addEventListener('click',  cerrarVentanaModal);
// 99. Vincula el cierre del modal al pulsar el botón de cancelar.
cancelarModal.addEventListener('click', cerrarVentanaModal);
// 100. Vincula el guardado al pulsar el botón de guardar.
guardarModal.addEventListener('click',  guardarEdicion);
// 101. Cierra el modal si el usuario hace clic fuera de la caja blanca (en la capa oscura).
capaModal.addEventListener('click', evento => { if (evento.target === capaModal) cerrarVentanaModal(); });

// 102. Atajo de teclado: cerrar el modal si se pulsa la tecla 'Escape'.
document.addEventListener('keydown', evento => { if (evento.key === 'Escape') cerrarVentanaModal(); });

// ─── Selectores de Prioridad ──────────────────────────────────────────────────

// 103. Función reutilizable para gestionar los grupos de botones de prioridad (Baja/Media/Alta).
function configurarSelectorPrioridad(contenedor, alSeleccionar) {
  // 104. Busca todos los botones dentro del contenedor especificado.
  contenedor.querySelectorAll('.prio-btn').forEach(boton => {
    // 105. Añade un detector de clics a cada botón de prioridad.
    boton.addEventListener('click', () => {
      // 106. Desactiva visualmente todos los botones del mismo grupo.
      contenedor.querySelectorAll('.prio-btn').forEach(b => b.classList.remove('prio-btn--active'));
      // 107. Activa visualmente solo el botón pulsado.
      boton.classList.add('prio-btn--active');
      // 108. Ejecuta la función de retorno pasando el valor (low, medium, high).
      alSeleccionar(boton.dataset.value);
    });
  });
}

// 109. Localiza el selector de prioridad del formulario principal.
const selectorPrioridadForm = document.querySelector('.panel--form .priority-selector');
// 110. Configura su lógica para que actualice la variable 'prioridadFormulario'.
configurarSelectorPrioridad(selectorPrioridadForm, valor => { prioridadFormulario = valor; });

// 111. Localiza el selector de prioridad dentro del modal de edición.
const selectorPrioridadEdicion = document.getElementById('edit-priority-selector');
// 112. Configura su lógica para que actualice la variable 'prioridadEdicion'.
configurarSelectorPrioridad(selectorPrioridadEdicion, valor => { prioridadEdicion = valor; });

// 113. Función para marcar manualmente el botón de prioridad activo en el modal.
function establecerPrioridadEdicion(valor) {
  // 114. Sincroniza la variable global.
  prioridadEdicion = valor;
  // 115. Itera los botones y aplica la clase 'active' solo al que coincida con el valor.
  selectorPrioridadEdicion.querySelectorAll('.prio-btn').forEach(boton => {
    boton.classList.toggle('prio-btn--active', boton.dataset.value === valor);
  });
}

// ─── Filtros ──────────────────────────────────────────────────────────────────

// 116. Busca todos los botones de filtrado (Todo, Pendientes, Completadas).
document.querySelectorAll('.filter-btn[data-filter]').forEach(boton => {
  // 117. Añade un evento de clic para cambiar la vista de la lista.
  boton.addEventListener('click', () => {
    // 118. Limpia la clase activa de todos los botones de filtro.
    document.querySelectorAll('.filter-btn[data-filter]')
      .forEach(b => b.classList.remove('filter-btn--active'));
    // 119. Marca el botón actual como seleccionado.
    boton.classList.add('filter-btn--active');
    // 120. Actualiza el estado global del filtro con el valor del atributo data-filter.
    filtroActual = boton.dataset.filter;
    // 121. Refresca la lista para mostrar solo lo que corresponde.
    renderizar();
  });
});

// 122. Lógica para el botón de "Limpiar completadas".
botonLimpiarCompletadas.addEventListener('click', async () => {
  // 123. Identifica cuáles tareas están marcadas como completas.
  const terminadas = tareas.filter(t => t.completed);
  // 124. Si no hay nada que borrar, muestra una notificación y sale.
  if (terminadas.length === 0) { mostrarNotificacion('No hay tareas completadas'); return; }
  // 125. Envía múltiples peticiones DELETE en paralelo para borrar cada tarea terminada en el servidor.
  await Promise.all(terminadas.map(t => peticionApi(`${RUTA_API}/${t.id}`, { method: 'DELETE' })));
  // 126. Actualiza el estado local manteniendo solo las tareas que NO estaban completadas.
  tareas = tareas.filter(t => !t.completed);
  // 127. Refresca la interfaz.
  renderizar();
  // 128. Informa al usuario de cuántas tareas se eliminaron.
  mostrarNotificacion(`✓ ${terminadas.length} tarea(s) eliminadas`);
});

// ─── Botones de Acción y Teclado ───────────────────────────────────────────────

// 129. Ejecuta la creación de tarea al pulsar el botón añadir.
botonAñadir.addEventListener('click', crearTarea);
// 130. Ejecuta la creación de tarea si el usuario pulsa 'Enter' mientras escribe en el título.
entradaTitulo.addEventListener('keydown', evento => { if (evento.key === 'Enter') crearTarea(); });

// ─── Notificaciones (Toast) ────────────────────────────────────────────────────

// 131. Variable para almacenar el identificador del temporizador del toast.
let temporizadorNotificacion;
// 132. Función para mostrar un mensaje temporal en pantalla.
function mostrarNotificacion(mensaje) {
  // 133. Cancela cualquier temporizador previo para evitar que el mensaje se cierre antes de tiempo.
  clearTimeout(temporizadorNotificacion);
  // 134. Inserta el texto en el elemento flotante.
  notificacionFlotante.textContent = mensaje;
  // 135. Añade la clase CSS para que el elemento aparezca (opacidad/animación).
  notificacionFlotante.classList.add('show');
  // 136. Programa la desaparición del mensaje tras 2.4 segundos.
  temporizadorNotificacion = setTimeout(() => notificacionFlotante.classList.remove('show'), 2400);
}

// ─── Utilidades (Helpers) ──────────────────────────────────────────────────────

// 137. Función simple para actualizar el texto de error en el formulario de creación.
function mostrarErrorFormulario(mensaje) { errorFormulario.textContent = mensaje; }

// 138. Función de seguridad para evitar ataques XSS; convierte caracteres peligrosos en entidades HTML.
function escaparHtml(cadena) {
  return cadena.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
            .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// ─── Inicialización ───────────────────────────────────────────────────────────

// 139. Llama a la carga inicial de datos cuando el script se termina de leer.
cargarTareas();
