// 1. Importa el framework Express para gestionar el servidor y las rutas.
const express = require('express');

// 2. Importa el módulo File System (fs) para leer y escribir archivos en el disco.
const fs = require('fs');

// 3. Importa el módulo Path para manejar rutas de archivos y directorios de forma segura.
const path = require('path');

// 4. Inicializa la aplicación de Express.
const app = express();

// 5. Define el puerto de red donde escuchará el servidor (3000).
const PUERTO = 3000;

// 6. Define la ruta absoluta hacia el archivo JSON que servirá como nuestra base de datos local.
const ARCHIVO_DATOS = path.join(__dirname, 'tareas.json');

// ── Middleware (Funciones intermedias) ──────────────────────────────────────

// 7. Configura Express para que entienda y procese automáticamente el cuerpo de peticiones en formato JSON.
app.use(express.json());

// 8. Sirve archivos estáticos (HTML, CSS, JS del cliente) desde la carpeta 'public'.
app.use(express.static(path.join(__dirname, 'public')));

// ── Ayudantes (Helpers) ─────────────────────────────────────────────────────

// 9. Función para obtener el listado de tareas desde el archivo JSON.
function leerTareas() {
  // 10. Verifica si el archivo tareas.json no existe en el disco.
  if (!fs.existsSync(ARCHIVO_DATOS)) {
    // 11. Si no existe, crea el archivo con un array vacío inicializado.
    fs.writeFileSync(ARCHIVO_DATOS, JSON.stringify([], null, 2));
  }
  // 12. Lee el contenido del archivo, lo interpreta como texto UTF-8 y lo convierte a un objeto JS.
  return JSON.parse(fs.readFileSync(ARCHIVO_DATOS, 'utf-8'));
}

// 13. Función para persistir el array de tareas en el archivo JSON.
function escribirTareas(tareas) {
  // 14. Convierte el objeto JS a texto JSON con una sangría de 2 espacios para que sea legible.
  fs.writeFileSync(ARCHIVO_DATOS, JSON.stringify(tareas, null, 2));
}

// 15. Función para crear un identificador único alfanumérico.
function generarId() {
  // 16. Combina la marca de tiempo actual en base 36 con un número aleatorio truncado.
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ── GET /api/tareas ── Listar todas las tareas ───────────────────────────────

// 17. Define la ruta GET para obtener el listado completo de tareas.
app.get('/api/tareas', (req, res) => {
  // 18. Obtiene las tareas actuales llamando al ayudante de lectura.
  const tareas = leerTareas();
  // 19. Envía las tareas al cliente en formato JSON con un código de estado 200 (éxito).
  res.json(tareas);
});

// ── GET /api/tareas/:id ── Obtener una tarea específica ─────────────────────

// 20. Define la ruta GET con un parámetro dinámico ':id' para buscar una tarea concreta.
app.get('/api/tareas/:id', (req, res) => {
  // 21. Carga la lista completa de tareas.
  const tareas = leerTareas();
  // 22. Busca dentro del array la tarea cuyo ID coincida con el pasado por la URL (req.params.id).
  const tarea = tareas.find(t => t.id === req.params.id);
  // 23. Si no existe la tarea, responde con un error 404 (No encontrado).
  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
  // 24. Si existe, envía el objeto de la tarea encontrada.
  res.json(tarea);
});

// ── POST /api/tareas ── Crear una nueva tarea ───────────────────────────────

// 25. Define la ruta POST para recibir y crear un nuevo recurso.
app.post('/api/tareas', (req, res) => {
  // 26. Extrae el título, descripción y prioridad del cuerpo de la petición (JSON enviado por el cliente).
  const { title: titulo, description: descripcion, priority: prioridad } = req.body;
  // 27. Validación: Si el título no viene o está vacío después de limpiar espacios, devuelve error 400.
  if (!titulo || titulo.trim() === '') {
    return res.status(400).json({ error: 'El título es obligatorio' });
  }
  // 28. Lee el estado actual de la base de datos JSON.
  const tareas = leerTareas();
  // 29. Construye el nuevo objeto de tarea con valores por defecto y datos recibidos.
  const nuevaTarea = {
    id: generarId(), // 30. Asigna el ID único generado.
    title: titulo.trim(), // 31. Limpia espacios en el título.
    description: (descripcion || '').trim(), // 32. Maneja descripción nula y limpia espacios.
    // 33. Valida la prioridad: si no es una de las permitidas, asigna 'medium' por defecto.
    priority: ['low', 'medium', 'high'].includes(prioridad) ? prioridad : 'medium',
    completed: false, // 34. Por defecto, una tarea nueva no está terminada.
    createdAt: new Date().toISOString(), // 35. Guarda la fecha y hora exacta de creación.
  };
  // 36. Agrega la nueva tarea al array local.
  tareas.push(nuevaTarea);
  // 37. Guarda el array actualizado en el disco duro.
  escribirTareas(tareas);
  // 38. Responde con código 201 (Creado) y el objeto de la tarea recién generada.
  res.status(201).json(nuevaTarea);
});

// ── PUT /api/tareas/:id ── Actualizar una tarea existente ────────────────────

// 39. Define la ruta PUT para modificar datos de una tarea específica.
app.put('/api/tareas/:id', (req, res) => {
  // 40. Lee el archivo de datos.
  const tareas = leerTareas();
  // 41. Encuentra la posición (índice) de la tarea basándose en el ID de la URL.
  const indice = tareas.findIndex(t => t.id === req.params.id);
  // 42. Si el índice es -1 significa que no se encontró el recurso. Error 404.
  if (indice === -1) return res.status(404).json({ error: 'Tarea no encontrada' });

  // 43. Extrae los posibles campos a actualizar del cuerpo de la petición.
  const { title: titulo, description: descripcion, priority: prioridad, completed: completada } = req.body;
  // 44. Obtiene la referencia de la tarea en esa posición del array.
  const tarea = tareas[indice];

  // 45. Si el título está presente en la petición, actualiza el valor limpiando espacios.
  if (titulo !== undefined) tarea.title = titulo.trim();
  // 46. Si la descripción está presente, la actualiza limpiando espacios.
  if (descripcion !== undefined) tarea.description = descripcion.trim();
  // 47. Si la prioridad es válida, la actualiza.
  if (prioridad !== undefined && ['low', 'medium', 'high'].includes(prioridad)) tarea.priority = prioridad;
  // 48. Si el estado de completado está presente, lo convierte a Booleano y lo guarda.
  if (completada !== undefined) tarea.completed = Boolean(completada);
  
  // 49. Registra la marca de tiempo de la última modificación.
  tarea.updatedAt = new Date().toISOString();

  // 50. Guarda los cambios de todo el array en el archivo JSON.
  escribirTareas(tareas);
  // 51. Envía la tarea modificada como respuesta.
  res.json(tarea);
});

// ── DELETE /api/tareas/:id ── Eliminar una tarea ─────────────────────────────

// 52. Define la ruta DELETE para borrar un registro por su ID.
app.delete('/api/tareas/:id', (req, res) => {
  // 53. Lee las tareas actuales.
  const tareas = leerTareas();
  // 54. Busca el índice del elemento a borrar.
  const indice = tareas.findIndex(t => t.id === req.params.id);
  // 55. Si no existe, devuelve error 404.
  if (indice === -1) return res.status(404).json({ error: 'Tarea no encontrada' });
  
  // 56. Elimina el elemento del array usando splice y captura el objeto eliminado.
  const eliminada = tareas.splice(indice, 1)[0];
  // 57. Sobrescribe el archivo JSON con el array reducido.
  escribirTareas(tareas);
  // 58. Responde confirmando la eliminación y devolviendo los datos de la tarea borrada.
  res.json({ message: 'Tarea eliminada', task: eliminada });
});

// ── Captura todo (SPA) ───────────────────────────────────────────────────────

// 59. Ruta comodín ('*') que captura cualquier URL que no coincida con las anteriores.
app.get('*', (req, res) => {
  // 60. Envía el archivo index.html para que el frontend gestione la navegación (Single Page Application).
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 61. Inicia el servidor y lo pone a la escucha en el puerto definido.
app.listen(PUERTO, () => {
  // 62. Imprime un mensaje en la consola indicando que el servidor está listo.
  console.log(`✅ Servidor en http://localhost:${PUERTO}`);
});
