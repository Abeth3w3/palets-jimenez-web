/**
 * «Mi pedido»: lista de palets que el cliente va reuniendo en el catálogo y envía de una vez
 * por WhatsApp (o por el formulario de contacto). No hay pagos: es una solicitud de presupuesto.
 * Se guarda en localStorage para que no se pierda al cambiar de página.
 */
import { products } from '../data/products.js';
import { gallery, ideaId } from '../data/gallery.js';
import { company } from '../data/company.js';
import { esc, fmtEUR, openDialog, wireDialog } from './utils.js';

const KEY = 'pj-pedido';
const MAX = 9999;
const WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5.9-1.7a.6.6 0 0 0 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.4 6.4 0 0 0 1.3 3.4 14.7 14.7 0 0 0 5.7 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.1-.3-.2-.6-.3Z"/></svg>';
const BOX_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></svg>';
const TRASH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';


const byId = (id) => products.find((p) => p.id === id);
const ideaById = (id) => gallery.find((g) => !g.placeholder && ideaId(g) === id);
const clamp = (n) => Math.min(MAX, Math.max(1, Math.round(Number(n) || 1)));

/** Opciones de montaje para las ideas de decoración. */
export const INSTALL = {
  empresa: { label: 'Que lo haga e instale la empresa', short: 'Lo hace e instala la empresa' },
  yo: { label: 'Lo monto yo: solo necesito los palets', short: 'Lo monto yo (solo palets)' },
  consejo: { label: 'Aún no lo sé, quiero consejo', short: 'Aún no lo sé, quiero consejo' },
};

// ---------- Estado ----------
let items = load();
let ideas = loadIdeas();
let extra = { name: '', place: '', notes: '' };
try { Object.assign(extra, JSON.parse(localStorage.getItem(KEY + '-datos') || '{}')); } catch { /* sin datos */ }

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((i) => byId(i.id)).map((i) => ({ id: i.id, qty: clamp(i.qty) })) : [];
  } catch { return []; }
}
function loadIdeas() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY + '-ideas') || '[]');
    return Array.isArray(raw) ? raw.filter((i) => ideaById(i.id)).map((i) => ({
      id: i.id, install: INSTALL[i.install] ? i.install : 'consejo', note: String(i.note || '').slice(0, 200),
    })) : [];
  } catch { return []; }
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    localStorage.setItem(KEY + '-ideas', JSON.stringify(ideas));
  } catch { /* modo privado: sigue en memoria */ }
}
function save() {
  persist();
  document.dispatchEvent(new CustomEvent('cart:change'));
}

export const cart = {
  items: () => items.slice(),
  ideas: () => ideas.slice(),
  has: (id) => items.some((i) => i.id === id),
  hasIdea: (id) => ideas.some((i) => i.id === id),
  count: () => items.reduce((s, i) => s + i.qty, 0),
  /** Total para el botón flotante: unidades de palet + ideas. */
  size: () => items.reduce((s, i) => s + i.qty, 0) + ideas.length,
  isEmpty: () => items.length === 0 && ideas.length === 0,
  summary: () => summary(),
  add(id, qty = 1) {
    if (!byId(id)) return;
    undo = null;
    const it = items.find((i) => i.id === id);
    if (it) it.qty = clamp(it.qty + qty); else items.push({ id, qty: clamp(qty) });
    save();
  },
  addIdea(id) {
    if (!ideaById(id) || cart.hasIdea(id)) return;
    undo = null;
    ideas.push({ id, install: 'consejo', note: '' });
    save();
  },
  set(id, qty) { const it = items.find((i) => i.id === id); if (it) { undo = null; it.qty = clamp(qty); save(); } },
  remove(id) { keepUndo(`«${byId(id)?.name}» quitado del pedido.`); items = items.filter((i) => i.id !== id); save(); },
  removeIdea(id) { keepUndo(`«${ideaById(id)?.title}» quitado del pedido.`); ideas = ideas.filter((i) => i.id !== id); save(); },
  clear() { keepUndo('Lista vaciada.'); items = []; ideas = []; save(); },
  open: () => openCart(),
};

/** «Deshacer»: copia del pedido antes de quitar algo, visible hasta el siguiente cambio o al cerrar. */
let undo = null;
function keepUndo(text) { undo = { text, items: items.map((i) => ({ ...i })), ideas: ideas.map((i) => ({ ...i })) }; }
function restore() { if (!undo) return; ({ items, ideas } = undo); undo = null; save(); }

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function summary() {
  return [
    items.length && `${plural(cart.count(), 'unidad', 'unidades')} de palet`,
    ideas.length && plural(ideas.length, 'idea de decoración', 'ideas de decoración'),
  ].filter(Boolean).join(' · ');
}

/** Texto del pedido, listo para WhatsApp (admite *negrita*) o para el formulario. */
export function orderText({ whatsapp = true } = {}) {
  const b = (s) => (whatsapp ? `*${s}*` : s);
  const out = ['Hola, quiero pedir presupuesto:'];
  if (items.length) {
    out.push('', b('Palets'));
    items.forEach((i) => {
      const p = byId(i.id);
      const price = typeof p.price === 'number' ? ` — ${fmtEUR(p.price)}${p.priceUnit ? ` ${p.priceUnit}` : ''}` : '';
      out.push(`• ${i.qty} × ${p.name} (Ref. ${p.id})${price}`);
    });
    out.push(`Total: ${plural(cart.count(), 'unidad', 'unidades')} · ${plural(items.length, 'referencia', 'referencias')}`);
  }
  if (ideas.length) {
    out.push('', b('Decoración (ideas de su web)'));
    ideas.forEach((i) => {
      const g = ideaById(i.id);
      out.push(`• ${g.title}: ${g.text}`);
      out.push(`   Montaje: ${INSTALL[i.install].short}`);
      if (i.note) out.push(`   Detalles: ${i.note}`);
      out.push(`   Foto: ${new URL(g.src, location.href).href}`);
    });
  }
  if (extra.place || extra.name || extra.notes) out.push('');
  if (extra.place) out.push(`${b('Lugar')}: ${extra.place}`);
  if (extra.name) out.push(`${b('Nombre')}: ${extra.name}`);
  if (extra.notes) out.push(`${b('Comentarios')}: ${extra.notes}`);

  const asks = [];
  if (items.length) asks.push('precio, disponibilidad y coste del transporte de los palets');
  if (ideas.length) {
    asks.push(ideas.some((i) => i.install === 'empresa')
      ? 'qué palets harían falta para la decoración y cuánto costaría hacerla e instalarla'
      : 'qué palets harían falta para la decoración y su precio');
  }
  out.push('', `¿Me pueden indicar ${asks.join(', y ')}?`);
  return out.join('\n');
}

// ---------- Interfaz ----------
let dialog, fab;

function itemHTML(i) {
  const p = byId(i.id);
  return `
  <li class="cart__item">
    <img src="${esc(p.image)}" alt="" width="72" height="54" loading="lazy">
    <div class="cart__info">
      <a href="catalogo.html?producto=${encodeURIComponent(p.id)}" class="cart__name">${esc(p.name)}</a>
      <small>Ref. ${esc(p.id)} · ${esc(p.sizeLabel)}</small>
    </div>
    <div class="qty" role="group" aria-label="Cantidad de ${esc(p.name)}">
      <button type="button" data-qty="-1" data-id="${esc(p.id)}" aria-label="Quitar una unidad"${i.qty <= 1 ? ' disabled' : ''}>−</button>
      <input type="number" inputmode="numeric" min="1" max="${MAX}" value="${i.qty}" data-qty-input="${esc(p.id)}" aria-label="Unidades">
      <button type="button" data-qty="1" data-id="${esc(p.id)}" aria-label="Añadir una unidad">+</button>
    </div>
    <button type="button" class="cart__remove" data-remove="${esc(p.id)}" aria-label="Quitar ${esc(p.name)} del pedido" title="Quitar">${TRASH_ICON}</button>
  </li>`;
}

function ideaHTML(i) {
  const g = ideaById(i.id);
  const name = `install-${esc(i.id)}`;
  return `
  <li class="cart__item cart__item--idea">
    <img src="${esc(g.src)}" alt="" width="72" height="54" loading="lazy">
    <div class="cart__info">
      <span class="cart__name">${esc(g.title)}</span>
      <small>${esc(g.text)}</small>
    </div>
    <button type="button" class="cart__remove" data-remove-idea="${esc(i.id)}" aria-label="Quitar la idea ${esc(g.title)}" title="Quitar">${TRASH_ICON}</button>
    <fieldset class="install">
      <legend>¿Quién lo monta?</legend>
      ${Object.entries(INSTALL).map(([k, o]) => `
        <label class="install__opt"><input type="radio" name="${name}" value="${k}" data-install="${esc(i.id)}"${i.install === k ? ' checked' : ''}><span>${esc(o.label)}</span></label>`).join('')}
    </fieldset>
    <label class="install__note"><span>Medidas, colores o cambios <span class="muted">(opcional)</span></span>
      <input type="text" maxlength="200" value="${esc(i.note)}" data-idea-note="${esc(i.id)}" placeholder="p. ej. sofá de 3 plazas en blanco">
    </label>
  </li>`;
}

function render() {
  const n = cart.size();
  if (fab) {
    fab.hidden = n === 0;
    fab.querySelector('[data-cart-count]').textContent = n;
    fab.setAttribute('aria-label', `Mi pedido: ${summary() || 'vacío'}`);
  }
  if (!dialog) return;
  const body = dialog.querySelector('[data-cart-body]');
  const foot = dialog.querySelector('[data-cart-foot]');
  dialog.querySelector('[data-cart-summary]').textContent = summary();
  foot.hidden = cart.isEmpty();
  const undoHTML = undo ? `<p class="cart__undo" role="status"><span>${esc(undo.text)}</span><button type="button" data-undo>Deshacer</button></p>` : '';
  body.innerHTML = undoHTML + (cart.isEmpty()
    ? `<div class="cart__empty">${BOX_ICON}<p>Aún no ha añadido palets ni ideas de decoración.</p><a class="btn btn--primary" href="catalogo.html">Ver catálogo</a><a href="index.html#decoracion">Ver ideas de decoración</a></div>`
    : [
      items.length ? `<h3 class="cart__group">Palets</h3><ul class="cart__list">${items.map(itemHTML).join('')}</ul>` : '',
      ideas.length ? `<h3 class="cart__group">Decoración</h3><ul class="cart__list">${ideas.map(ideaHTML).join('')}</ul>` : '',
    ].join(''));
  updateLinks();
}

function updateLinks() {
  if (!dialog) return;
  dialog.querySelector('[data-cart-wa]').href = `https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent(orderText())}`;
}

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'modal cart';
  dialog.setAttribute('aria-labelledby', 'cart-title');
  dialog.innerHTML = `
    <div class="cart__head">
      <div><h2 id="cart-title">Mi pedido</h2><p class="cart__summary" data-cart-summary></p></div>
      <button class="modal__close" type="button" data-close aria-label="Cerrar">×</button>
    </div>
    <div class="cart__body" data-cart-body></div>
    <div class="cart__foot" data-cart-foot>
      <details class="cart__extra">
        <summary>Añadir lugar, nombre y comentarios <span class="muted">(opcional)</span></summary>
        <label>Lugar de entrega o de instalación<input name="place" autocomplete="address-level2" maxlength="80" placeholder="Localidad o código postal"></label>
        <label>Nombre o empresa<input name="name" autocomplete="name" maxlength="80"></label>
        <label>Comentarios<textarea name="notes" rows="2" maxlength="400" placeholder="Fechas, si necesita carga en camión, etc."></textarea></label>
      </details>
      <a class="whatsapp-cta cart__send" data-cart-wa target="_blank" rel="noopener noreferrer">
        ${WA_ICON}<span><strong>Enviar pedido por WhatsApp</strong><small>Se abre con la lista escrita; solo tiene que pulsar enviar</small></span>
      </a>
      <p class="cart__note">Es una solicitud de presupuesto: no se paga nada aquí. Le confirmamos precio, disponibilidad y transporte por WhatsApp.</p>
      <div class="cart__alt">
        <a href="tel:+34925521787">Prefiero llamar: 925 52 17 87</a>
        <button type="button" data-cart-clear>Vaciar lista</button>
      </div>
    </div>`;
  document.body.append(dialog);
  wireDialog(dialog);
  Object.entries(extra).forEach(([k, v]) => { dialog.querySelector(`[name="${k}"]`).value = v; });
  if (Object.values(extra).some(Boolean) && matchMedia('(min-width: 560px)').matches) dialog.querySelector('.cart__extra').open = true;

  dialog.addEventListener('click', (e) => {
    const q = e.target.closest('[data-qty]');
    if (q) { const it = items.find((i) => i.id === q.dataset.id); cart.set(q.dataset.id, it.qty + Number(q.dataset.qty)); return; }
    const r = e.target.closest('[data-remove]');
    if (r) { cart.remove(r.dataset.remove); return; }
    const ri = e.target.closest('[data-remove-idea]');
    if (ri) { cart.removeIdea(ri.dataset.removeIdea); return; }
    if (e.target.closest('[data-undo]')) { restore(); return; }
    if (e.target.closest('[data-cart-clear]') && confirm(`Se quitarán de la lista ${summary()}. Podrá deshacerlo justo después. ¿Vaciar la lista?`)) cart.clear();
  });
  dialog.addEventListener('close', () => { if (undo) { undo = null; render(); } });
  dialog.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-qty-input]');
    if (inp) cart.set(inp.dataset.qtyInput, inp.value);
    const ins = e.target.closest('[data-install]');
    if (ins) { ideas.find((i) => i.id === ins.dataset.install).install = ins.value; persist(); updateLinks(); }
  });
  dialog.addEventListener('input', (e) => {
    const note = e.target.closest('[data-idea-note]');
    if (note) { ideas.find((i) => i.id === note.dataset.ideaNote).note = note.value.trim().slice(0, 200); persist(); updateLinks(); return; }
    if (e.target.name in extra) {
      extra[e.target.name] = e.target.value.trim();
      try { localStorage.setItem(KEY + '-datos', JSON.stringify(extra)); } catch { /* modo privado */ }
      updateLinks();
    }
  });
}

function openCart() {
  render();
  openDialog(dialog);
}

export function initCart() {
  fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'cart-fab';
  fab.innerHTML = `${BOX_ICON}<span class="cart-fab__label">Mi pedido</span><span class="cart-fab__count" data-cart-count>0</span>`;
  fab.addEventListener('click', openCart);
  document.body.append(fab);
  build();
  render();
  document.addEventListener('cart:change', render);
  // Otra pestaña cambió el pedido
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === KEY + '-ideas') { items = load(); ideas = loadIdeas(); render(); } });
}

/** Pequeño aviso de «añadido» y animación del botón flotante. */
export function bump() {
  if (!fab) return;
  fab.classList.remove('is-bump');
  void fab.offsetWidth;
  fab.classList.add('is-bump');
}
