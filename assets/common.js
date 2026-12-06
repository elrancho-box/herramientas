const R = window.RANCHO;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Número con coma decimal y sin ceros sobrantes
function fmt(n, dec = 2) {
  if (n === null || n === undefined || isNaN(n)) return '–';
  const r = Math.round(n * 10 ** dec) / 10 ** dec;
  return r.toLocaleString('es-ES', { maximumFractionDigits: dec });
}
// Lee un número aceptando coma o punto
function num(v) {
  if (typeof v !== 'string') v = String(v ?? '');
  v = v.trim().replace(',', '.');
  if (v === '') return NaN;
  return Number(v);
}

// Reparte un peso por lado de forma voraz (de mayor a menor).
// Devuelve {discos: [..], resto}
function repartir(peso, discos) {
  const out = [];
  let resto = Math.round(peso * 1000) / 1000;
  for (const d of discos) {
    while (resto + 1e-9 >= d) { out.push(d); resto = Math.round((resto - d) * 1000) / 1000; }
  }
  return { discos: out, resto };
}

// Incremento mínimo cargable en la barra = 2 × disco más pequeño
function paso(discos = R.discos) { return 2 * Math.min(...discos); }

// Redondea un peso total a lo que se puede cargar en una barra
function redondearBarra(total, barra, discos = R.discos) {
  if (total <= barra) return barra;
  const p = paso(discos);
  return barra + Math.round((total - barra) / p) * p;
}

// Agrupa discos: [25,25,10] -> "2×25 + 10"
function agrupar(lista) {
  if (!lista.length) return '—';
  const m = new Map();
  lista.forEach(d => m.set(d, (m.get(d) || 0) + 1));
  return [...m].map(([d, c]) => (c > 1 ? `${c}×` : '') + fmt(d)).join(' + ');
}

// Dibujo de discos (chips de colores)
function chips(lista) {
  if (!lista.length) return '<span class="muted">Barra sola</span>';
  return '<div class="chips">' + lista.map(d => {
    const c = R.colores[d] || '#64748b';
    const claro = ['#f5f5f5', '#eab308', '#9ca3af'].includes(c);
    const h = Math.max(36, Math.min(76, 30 + d * 1.8));
    return `<span class="chip" style="background:${c};color:${claro ? '#111' : '#fff'};height:${h}px">${fmt(d)}</span>`;
  }).join('') + '</div>';
}

// Tiempo: "m:ss" o "h:mm:ss" -> segundos
function parseTiempo(s) {
  s = String(s || '').trim().replace(/[.,']/g, ':');
  if (!s) return NaN;
  const p = s.split(':').map(Number);
  if (p.some(isNaN)) return NaN;
  return p.reduce((a, b) => a * 60 + b, 0);
}
function fmtTiempo(seg, conDecimas = false) {
  if (!isFinite(seg) || seg < 0) return '–';
  if (!conDecimas) seg = Math.round(seg);
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60);
  let s = seg % 60;
  s = conDecimas ? s.toFixed(1).padStart(4, '0') : String(Math.floor(s)).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

// Selector de barra
function barraSelect(id) {
  return `<div class="seg" id="${id}">` + R.barras.map((b, i) =>
    `<button type="button" data-v="${b}" class="${i === 0 ? 'on' : ''}">${fmt(b)} kg</button>`).join('') + '</div>';
}
function segValor(el) { return num($('.on', el).dataset.v); }
function segInit(el, cb) {
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', el).forEach(x => x.classList.toggle('on', x === b)); cb && cb(b.dataset.v);
  });
}

// Si la página está dentro de Notion (iframe), muestra el botón de pantalla completa
document.addEventListener('DOMContentLoaded', () => {
  const full = $('#abrir');
  if (full) {
    if (window.self !== window.top) full.hidden = false;
    full.href = location.href;
  }
});
