// ── ESTADO ───────────────────────────────────────────────────────────────────
const arena   = document.getElementById('arena');
const ball    = document.createElement('div');
ball.id = 'ball';
arena.appendChild(ball);

let running   = false;
let score     = 0;
let lives     = 3;
let timeLeft  = 30;       // tiempo restante en segundos
let ballX, ballY;         // posición actual de la bola (px)
let velX = 0, velY = 0;  // velocidad
let targets   = [];       // destinos activos
let sensorMode = 'event'; // 'api' o 'event'
let sensor;
let lastTrail = 0;
let lastTimeUpdate = 0;   // último tiempo que se actualizó el contador
let animId;

// ── INIT POSICIÓN ─────────────────────────────────────────────────────────────
function resetBall() {
  const w = arena.clientWidth;
  const h = arena.clientHeight;
  ballX = w / 2;
  ballY = h / 2;
  velX = 0; velY = 0;
  updateBallDOM();
}

function updateBallDOM() {
  ball.style.left = ballX + 'px';
  ball.style.top  = ballY + 'px';
}

// ── DESTINOS ──────────────────────────────────────────────────────────────────
const EMOJIS = ['⭐','🎯','💎','🔥','🌀'];

function spawnTarget() {
  const w = arena.clientWidth;
  const h = arena.clientHeight;
  const pad = 50;
  const x = pad + Math.random() * (w - pad*2);
  const y = pad + Math.random() * (h - pad*2);

  const el = document.createElement('div');
  el.className = 'target';
  el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  arena.appendChild(el);

  targets.push({ el, x, y });
}

function removeTarget(t) {
  t.el.remove();
  targets = targets.filter(o => o !== t);
}

// ── TRAIL ─────────────────────────────────────────────────────────────────────
function addTrail() {
  const tr = document.createElement('div');
  tr.className = 'trail';
  tr.style.left   = ballX + 'px';
  tr.style.top    = ballY + 'px';
  const s = 6 + Math.random() * 8;
  tr.style.width  = s + 'px';
  tr.style.height = s + 'px';
  arena.appendChild(tr);
  setTimeout(() => tr.remove(), 500);
}

// ── ACCELEROMETER DATA ────────────────────────────────────────────────────────
let ax = 0, ay = 0; // aceleración en g

function onMotion(e) {
  // DeviceMotionEvent da aceleración en m/s²
  const acc = e.accelerationIncludingGravity;
  if (!acc) return;
  ax = acc.x || 0;
  ay = acc.y || 0;
}

// ── PITCH / ROLL desde aceleración ────────────────────────────────────────────
// Pitch: rotación eje X (inclinación adelante/atrás)
// Roll:  rotación eje Y (inclinación izquierda/derecha)
function getPitchRoll(accX, accY, accZ) {
  // accZ puede estar disponible o no; lo estimamos a 9.8 si no llega
  const z = accZ || 9.8;
  const pitch = Math.atan2(accY, Math.sqrt(accX*accX + z*z)) * 180 / Math.PI;
  const roll  = Math.atan2(-accX, z) * 180 / Math.PI;
  return { pitch, roll };
}

// ── GAME LOOP ─────────────────────────────────────────────────────────────────
const GRAVITY  = 0.4;  // sensibilidad
const FRICTION = 0.88; // rozamiento
const CAPTURE  = 35;   // radio captura px

function gameLoop() {
  if (!running) return;
  animId = requestAnimationFrame(gameLoop);

  const w = arena.clientWidth;
  const h = arena.clientHeight;

  // Aplicar aceleración del sensor (movimiento invertido)
  velX -= ax * GRAVITY;
  velY += ay * GRAVITY; // invertimos Y (pantalla vs mundo real)

  velX *= FRICTION;
  velY *= FRICTION;

  ballX += velX;
  ballY += velY;

  // Rebotar en paredes
  const r = 18;
  if (ballX < r) { ballX = r; velX *= -0.5; }
  if (ballX > w - r) { ballX = w - r; velX *= -0.5; }
  if (ballY < r) { ballY = r; velY *= -0.5; }
  if (ballY > h - r) { ballY = h - r; velY *= -0.5; }

  updateBallDOM();

  // Trail
  const now = Date.now();
  if (now - lastTrail > 60) { addTrail(); lastTrail = now; }

  // Actualizar tiempo cada segundo
  if (now - lastTimeUpdate >= 1000) {
    timeLeft--;
    lastTimeUpdate = now;
    document.getElementById('val-time').textContent = timeLeft;

    // Game Over cuando el tiempo llegue a cero
    if (timeLeft <= 0) {
      stopGame();
      showToast('⏰ ¡TIEMPO!');
      setTimeout(() => {
        document.getElementById('overlay').style.display = 'flex';
      }, 1000);
      return;
    }
  }

  // Calcular pitch/roll para UI
  const { pitch, roll } = getPitchRoll(ax, ay, 9.8);
  updateUI(pitch, roll);

  // ¿Cerca del destino?
  let near = false;
  for (const t of [...targets]) {
    const dx = ballX - t.x;
    const dy = ballY - t.y;
    const dist = Math.sqrt(dx*dx + dy*dy);

    if (dist < CAPTURE) {
      captureTarget(t);
    } else if (dist < 80) {
      near = true;
    }
  }
  ball.classList.toggle('near', near);
}

function captureTarget(t) {
  removeTarget(t);
  score += 10;
  document.getElementById('val-score').textContent = score;

  // Flash
  const flash = document.getElementById('flash');
  flash.classList.add('pop');
  setTimeout(() => flash.classList.remove('pop'), 150);

  // Toast
  showToast(['¡BIEN!','¡GENIAL!','¡PERFECTO!','¡BOOM!'][Math.floor(Math.random()*4)]);

  // Vibrar
  if ('vibrate' in navigator) navigator.vibrate([50, 30, 80]);

  // Spawnear nuevo destino después de un momento
  setTimeout(spawnTarget, 600);
}

// ── UI ────────────────────────────────────────────────────────────────────────
function updateUI(pitch, roll) {
  document.getElementById('val-pitch').textContent = pitch.toFixed(1) + '°';
  document.getElementById('val-roll').textContent  = roll.toFixed(1)  + '°';

  // Barras centradas
  setBar('pitch-bar', pitch);
  setBar('roll-bar', roll);
}

function setBar(id, deg) {
  const el = document.getElementById(id);
  const pct = Math.min(Math.abs(deg) / 90, 1) * 50; // 0–50%
  if (deg >= 0) {
    el.style.left  = '50%';
    el.style.width = pct + '%';
  } else {
    el.style.left  = (50 - pct) + '%';
    el.style.width = pct + '%';
  }
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
let toastT;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 800);
}

// ── START ─────────────────────────────────────────────────────────────────────
document.getElementById('btn-start').addEventListener('click', startGame);

async function startGame() {
  document.getElementById('overlay').style.display = 'none';
  running = true;
  timeLeft = 30;
  lastTimeUpdate = Date.now();
  document.getElementById('val-time').textContent = timeLeft;
  resetBall();

  // Limpiar destinos anteriores
  targets.forEach(t => t.el.remove());
  targets = [];
  spawnTarget();
  spawnTarget();

  // Intentar Accelerometer API (Chrome moderno)
  if ('Accelerometer' in window) {
    try {
      const perm = await navigator.permissions.query({ name: 'accelerometer' });
      if (perm.state === 'granted' || perm.state === 'prompt') {
        sensor = new Accelerometer({ frequency: 60 });
        sensor.addEventListener('reading', () => {
          ax = sensor.x;
          ay = sensor.y;
        });
        sensor.start();
        sensorMode = 'api';
        console.log('✅ Accelerometer API activa');
      }
    } catch(e) {
      console.log('Accelerometer API no disponible, usando DeviceMotion');
    }
  }

  // Fallback: DeviceMotionEvent
  if (sensorMode !== 'api') {
    if (typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function') {
      // iOS 13+
      await DeviceMotionEvent.requestPermission();
    }
    window.addEventListener('devicemotion', onMotion);
    sensorMode = 'event';
    console.log('✅ DeviceMotionEvent activo');
  }

  document.getElementById('btn-start').textContent = '⏹ PARAR';
  document.getElementById('btn-start').onclick = stopGame;

  requestAnimationFrame(gameLoop);
}

function stopGame() {
  running = false;
  cancelAnimationFrame(animId);
  if (sensor) { try { sensor.stop(); } catch(e){} }
  window.removeEventListener('devicemotion', onMotion);
  document.getElementById('btn-start').textContent = '▶ INICIAR';
  document.getElementById('btn-start').onclick = startGame;
}

document.getElementById('btn-reset').addEventListener('click', () => {
  stopGame();
  score = 0; lives = 3; timeLeft = 30;
  document.getElementById('val-score').textContent = '0';
  document.getElementById('val-time').textContent = '30';
  document.getElementById('val-pitch').textContent = '0.0°';
  document.getElementById('val-roll').textContent  = '0.0°';
  setBar('pitch-bar', 0); setBar('roll-bar', 0);
  targets.forEach(t => t.el.remove());
  targets = [];
  document.getElementById('overlay').style.display = 'flex';
});

// ── EMULACIÓN RATÓN (PC/DevTools) ─────────────────────────────────────────────
// Para probar en escritorio sin sensor, inclinar "virtualmente" con el ratón
let mouseMode = false;
let centerX, centerY;

arena.addEventListener('mousemove', (e) => {
  if (running && !mouseMode) return; // en móvil real no usar
  if (!running) return;
  const r = arena.getBoundingClientRect();
  centerX = r.left + r.width  / 2;
  centerY = r.top  + r.height / 2;
  // simular aceleración basada en posición del ratón (movimiento invertido)
  ax = ((e.clientX - centerX) / r.width)  * 9;
  ay = -((e.clientY - centerY) / r.height) * 9;
});

// Detectar si estamos en escritorio
if (!('ontouchstart' in window)) {
  mouseMode = true;
  // Añadir hint
  const hint = document.createElement('div');
  hint.style.cssText = `
    position:absolute; bottom:8px; left:50%; transform:translateX(-50%);
    font-size:0.6rem; color:var(--muted); pointer-events:none; white-space:nowrap;
  `;
  hint.textContent = '🖥 Escritorio: mueve el ratón sobre el mapa para simular inclinación';
  arena.appendChild(hint);
}
