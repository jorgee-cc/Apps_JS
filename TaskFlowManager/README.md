# ✅ TaskFlow Manager

## Descripción
**TaskFlow** es un gestor de tareas profesional con interfaz moderna. Permite crear, organizar y gestionar tareas con prioridades, descripciones y seguimiento de progreso. Incluye un servidor Node.js backend.

## Características
- ✨ **Interfaz moderna**: Diseño minimalista y elegante
- 📝 **Crear tareas**: Con título, descripción y prioridades (Baja, Media, Alta)
- 📊 **Estadísticas en vivo**: Contador de tareas totales y completadas
- 🎯 **Priorización**: Organiza tareas por nivel de importancia
- 💾 **Persistencia**: Almacenamiento de datos con backend
- 📱 **Responsive**: Se adapta a cualquier dispositivo

## Tecnologías
- **Frontend**:
  - HTML5
  - CSS3 (Grid, Flexbox, animaciones)
  - JavaScript ES6+
- **Backend**:
  - Node.js
  - Express.js (server.js)
- **Fuentes**: Google Fonts (Syne, DM Mono)

## Cómo usar

### Instalación
```bash
cd TaskFlowManager
npm install
```

### Ejecutar el servidor
```bash
node server.js
```

El servidor se ejecutará en `http://localhost:3000`

### Uso
1. Abre la aplicación en tu navegador
2. Introduce el título de la tarea
3. (Opcional) Añade una descripción
4. Selecciona la prioridad
5. Haz clic en "Añadir tarea"
6. Marca las tareas como completadas
7. Elimina tareas cuando termines

## Archivos
- `index.html` - Interfaz principal
- `app.js` - Lógica frontend
- `server.js` - Servidor Node.js/Express
- `style.css` - Estilos de la aplicación
- `tasks.json` - Almacenamiento de datos

## Requisitos
- Node.js v14+
- npm
- Navegador moderno
