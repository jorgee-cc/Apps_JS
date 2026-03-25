// ── MAP INIT ──────────────────────────────────────────────────────────────────
const map = L.map('map', { zoomControl: true }).setView([40.4168, -3.7038], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap',
  maxZoom: 19
}).addTo(map);

// ── STATE ─────────────────────────────────────────────────────────────────────
let destMarker    = null;   // marcador de destino
let userMarker    = null;   // marcador del usuario
let accuracyCircle= null;   // círculo de precisión
let alertCircle   = null;   // círculo de radio de alerta
let watchId       = null;   // ID del watchPosition
let alerted       = false;  // ¿ya se notificó?
let alertRadius   = 50;    // metros

// ── CUSTOM ICONS ──────────────────────────────────────────────────────────────
const destIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:32px;height:32px;border-radius:50% 50% 50% 0;
    background:#ff4d6d;border:3px solid #fff;
    transform:rotate(-45deg);
    box-shadow:0 2px 12px rgba(255,77,109,0.6);
  "></div>`,
  iconSize: [32,32], iconAnchor:[16,32]
});

const userIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:20px;height:20px;border-radius:50%;
    background:#00e5a0;border:3px solid #fff;
    box-shadow:0 0 12px rgba(0,229,160,0.8);
  "></div>`,
  iconSize: [20,20], iconAnchor:[10,10]
});

// ── HINT ──────────────────────────────────────────────────────────────────────
const hint = document.getElementById('hint');

// ── MAP CLICK → SET DESTINATION ───────────────────────────────────────────────
map.on('click', (e) => {
  const { lat, lng } = e.latlng;

  if (destMarker) map.removeLayer(destMarker);
  if (alertCircle) map.removeLayer(alertCircle);

  destMarker = L.marker([lat, lng], { icon: destIcon })
    .bindPopup(`<b>Destino</b><br>${lat.toFixed(5)}, ${lng.toFixed(5)}`)
    .addTo(map);

  alertCircle = L.circle([lat, lng], {
    radius: alertRadius,
    color: '#ff4d6d',
    fillColor: '#ff4d6d',
    fillOpacity: 0.08,
    weight: 2,
    dashArray: '6 4'
  }).addTo(map);

  alerted = false;
  hint.classList.add('hidden');
  showToast('📍 Destino establecido', false);
  updateDistance();
});

// ── RADIUS SLIDER ─────────────────────────────────────────────────────────────
const slider      = document.getElementById('radius-slider');
const radiusLabel = document.getElementById('radius-label');

slider.addEventListener('input', () => {
  alertRadius = parseInt(slider.value);
  radiusLabel.textContent = alertRadius >= 1000
    ? (alertRadius / 1000).toFixed(1) + ' km'
    : alertRadius + ' m';

  if (alertCircle) alertCircle.setRadius(alertRadius);
  alerted = false;
  updateDistance();
});

// ── GPS START / STOP ──────────────────────────────────────────────────────────
const btnStart = document.getElementById('btn-start');
const badge    = document.getElementById('status-badge');

btnStart.addEventListener('click', () => {
  if (watchId !== null) {
    // Detener
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
    btnStart.textContent = '▶ Iniciar GPS';
    badge.textContent = '● SIN GPS';
    badge.classList.remove('active');
    return;
  }

  if (!('geolocation' in navigator)) {
    showToast('❌ Geolocalización no disponible', true);
    return;
  }

  // Pedir permisos de notificación
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  btnStart.textContent = '⏹ Detener GPS';
  badge.textContent = '● GPS ACTIVO';
  badge.classList.add('active');

  watchId = navigator.geolocation.watchPosition(
    onPosition,
    onGPSError,
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
  );
});

// ── CLEAR ─────────────────────────────────────────────────────────────────────
document.getElementById('btn-clear').addEventListener('click', () => {
  if (destMarker)    { map.removeLayer(destMarker);    destMarker = null; }
  if (alertCircle)   { map.removeLayer(alertCircle);   alertCircle = null; }
  alerted = false;
  hint.classList.remove('hidden');
  document.getElementById('distance').textContent = '—';
  showToast('🗑 Destino eliminado', false);
});

// ── GPS CALLBACK ──────────────────────────────────────────────────────────────
function onPosition(pos) {
  const lat = pos.coords.latitude;
  const lng = pos.coords.longitude;
  const acc = pos.coords.accuracy;

  // Actualizar marcador usuario
  if (!userMarker) {
    userMarker = L.marker([lat, lng], { icon: userIcon })
      .bindPopup('<b>Tú estás aquí</b>')
      .addTo(map);
    map.setView([lat, lng], 15);
  } else {
    userMarker.setLatLng([lat, lng]);
  }

  // Círculo de precisión
  if (!accuracyCircle) {
    accuracyCircle = L.circle([lat, lng], {
      radius: acc,
      color: '#00e5a0',
      fillColor: '#00e5a0',
      fillOpacity: 0.05,
      weight: 1
    }).addTo(map);
  } else {
    accuracyCircle.setLatLng([lat, lng]);
    accuracyCircle.setRadius(acc);
  }

  document.getElementById('my-pos').textContent =
    `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

  updateDistance(lat, lng);
}

function onGPSError(err) {
  console.warn('GPS error:', err);
  showToast('⚠️ Error GPS: ' + err.message, true);
}

// ── DISTANCE CALCULATION ──────────────────────────────────────────────────────
function updateDistance(lat, lng) {
  if (!destMarker) return;

  // Si no se pasan coords, usar las del userMarker
  if (lat === undefined) {
    if (!userMarker) return;
    const ll = userMarker.getLatLng();
    lat = ll.lat; lng = ll.lng;
  }

  const dest   = destMarker.getLatLng();
  const dist   = haversine(lat, lng, dest.lat, dest.lng);
  const distEl = document.getElementById('distance');

  if (dist < 1000) {
    distEl.textContent = Math.round(dist) + ' m';
  } else {
    distEl.textContent = (dist / 1000).toFixed(2) + ' km';
  }

  // ¿Dentro del radio de alerta?
  if (dist <= alertRadius && !alerted) {
    alerted = true;
    triggerAlert(Math.round(dist));
  }

  // Reset alerta si se aleja
  if (dist > alertRadius * 1.5) alerted = false;
}

// ── HAVERSINE FORMULA ─────────────────────────────────────────────────────────
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000; // metros
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function toRad(deg) { return deg * Math.PI / 180; }

// ── ALERT ─────────────────────────────────────────────────────────────────────
function triggerAlert(distMetros) {
  // Toast en pantalla
  showToast(`🔔 ¡Destino a ${distMetros} m!`, true);

  // Vibración (móvil)
  if ('vibrate' in navigator) {
    navigator.vibrate([300, 100, 300, 100, 600]);
  }

  // Notificación del sistema
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('¡Has llegado cerca!', {
      body: `Estás a ${distMetros} m de tu destino.`,
      icon: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
      vibrate: [200, 100, 200]
    });
  }
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
let toastTimeout;
function showToast(msg, isDanger = false) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'show' + (isDanger ? ' danger' : '');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.className = ''; }, 3500);
}
