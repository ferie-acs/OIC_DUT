// Lot 4 : champs de date et d'heure affichés en français, quel que soit le navigateur.
//
// Un <input type="date|time|datetime-local"> natif s'affiche dans la langue du NAVIGATEUR
// (« mm/dd/yyyy » sur un poste en anglais), jamais dans celle de la page (<html lang="fr">).
// Amélioration progressive, globale et idempotente, sur le modèle de searchable-select.js :
// - le champ natif reste dans le DOM (même id, name, type, valeur ISO, min, max, required,
//   événements « input » et « change ») : FormData, les filtres et les tests le lisent comme avant ;
// - devant lui, un champ texte affiche et accepte « jj/mm/aaaa », « hh:mm » (24 h) ou les deux ;
// - un bouton ouvre le sélecteur du système (showPicker) quand le navigateur le permet ;
// - la valeur native n'est jamais réécrite à l'initialisation : seule une saisie la modifie.
// Un champ peut rester natif avec l'attribut data-native-date (sur lui ou un ancêtre).
import { icon } from './icons.js';

/* ===== Fonctions pures (testées sans navigateur, sans Date ni Intl : aucun décalage de fuseau) ===== */

const pad2 = (n) => String(n).padStart(2, '0');
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const validDate = (y, m, d) => Number.isInteger(y) && y >= 1000 && y <= 9999 && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
const validTime = (h, mi, s = 0) => h >= 0 && h <= 23 && mi >= 0 && mi <= 59 && s >= 0 && s <= 59;

export const DATE_KINDS = Object.freeze({
  date: { placeholder: 'jj/mm/aaaa', digits: 8, hint: 'Format : jour/mois/année, par exemple 25/12/2026.', picker: 'Ouvrir le calendrier', iconName: 'calendar', invalid: 'Date invalide : saisissez-la au format jj/mm/aaaa.' },
  time: { placeholder: 'hh:mm', digits: 4, hint: 'Format : heures:minutes sur 24 heures, par exemple 14:30.', picker: 'Choisir l’heure', iconName: 'clock', invalid: 'Heure invalide : saisissez-la au format hh:mm, sur 24 heures.' },
  'datetime-local': { placeholder: 'jj/mm/aaaa hh:mm', digits: 12, hint: 'Format : jour/mois/année heures:minutes, par exemple 25/12/2026 14:30.', picker: 'Ouvrir le calendrier', iconName: 'calendar', invalid: 'Date invalide : saisissez-la au format jj/mm/aaaa hh:mm.' },
});

function isoDateToDisplay(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m && validDate(+m[1], +m[2], +m[3]) ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

function isoTimeToDisplay(value) {
  const m = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?$/.exec(value);
  if (!m || !validTime(+m[1], +m[2], +(m[3] || 0))) return '';
  return m[3] && m[3] !== '00' ? `${m[1]}:${m[2]}:${m[3]}` : `${m[1]}:${m[2]}`;
}

/** Valeur ISO du champ natif → texte affiché en français. Valeur vide ou mal formée → ''. */
export function isoToDisplay(type, iso) {
  const value = String(iso ?? '').trim();
  if (!value) return '';
  if (type === 'date') return isoDateToDisplay(value);
  if (type === 'time') return isoTimeToDisplay(value);
  if (type === 'datetime-local') {
    const [datePart, timePart, ...rest] = value.split('T');
    if (rest.length || !timePart) return '';
    const d = isoDateToDisplay(datePart);
    const t = isoTimeToDisplay(timePart);
    return d && t ? `${d} ${t}` : '';
  }
  return '';
}

function parseDisplayDate(text) {
  const m = /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{4})$/.exec(text) || /^(\d{2})(\d{2})(\d{4})$/.exec(text);
  if (!m) return null;
  const [d, mo, y] = [+m[1], +m[2], +m[3]];
  return validDate(y, mo, d) ? `${y}-${pad2(mo)}-${pad2(d)}` : null;
}

function parseDisplayTime(text) {
  const m = /^(\d{1,2})[:hH.](\d{2})(?::(\d{2}))?$/.exec(text)
    || /^(\d{1,2})[hH]()$/.exec(text)
    || /^(\d{2})(\d{2})$/.exec(text);
  if (!m) return null;
  const [h, mi] = [+m[1], +(m[2] || 0)];
  const s = m[3] === undefined ? null : +m[3];
  if (!validTime(h, mi, s ?? 0)) return null;
  return s === null ? `${pad2(h)}:${pad2(mi)}` : `${pad2(h)}:${pad2(mi)}:${pad2(s)}`;
}

/**
 * Texte saisi → valeur ISO attendue par le champ natif.
 * Retourne '' pour un champ vidé, null pour une saisie invalide (31/02, 25:00, texte partiel…).
 */
export function displayToIso(type, text) {
  const value = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (!value) return '';
  if (type === 'date') return parseDisplayDate(value);
  if (type === 'time') return parseDisplayTime(value);
  if (type === 'datetime-local') {
    const m = /^(\S+)(?: à | |T)(\S+)$/i.exec(value) || /^(\d{8})(\d{4})$/.exec(value);
    if (!m) return null;
    const d = parseDisplayDate(m[1]);
    const t = parseDisplayTime(m[2]);
    return d && t ? `${d}T${t}` : null;
  }
  return null;
}

/**
 * Masque de saisie : des chiffres tapés à la suite reçoivent « / », l'espace et « : » au bon endroit
 * (utile sur le pavé numérique d'un téléphone, qui n'a pas de « / »).
 */
export function maskDigits(type, text) {
  const kind = DATE_KINDS[type];
  if (!kind) return String(text ?? '');
  const d = String(text ?? '').replace(/\D/g, '').slice(0, kind.digits);
  const date = (s) => s.slice(0, 2) + (s.length > 2 ? `/${s.slice(2, 4)}` : '') + (s.length > 4 ? `/${s.slice(4, 8)}` : '');
  const time = (s) => s.slice(0, 2) + (s.length > 2 ? `:${s.slice(2, 4)}` : '');
  if (type === 'date') return date(d);
  if (type === 'time') return time(d);
  return date(d.slice(0, 8)) + (d.length > 8 ? ` ${time(d.slice(8))}` : '');
}

/* ===== Composant ===== */

const SELECTOR = 'input[type="date"],input[type="time"],input[type="datetime-local"]';
const instances = new Map();
let sequence = 0;
const PROTO = typeof HTMLInputElement !== 'undefined' ? HTMLInputElement.prototype : null;
const CAN_PICK = !!PROTO && typeof PROTO.showPicker === 'function';

// Le champ visible n'appartient à aucun formulaire : il n'est ni soumis, ni validé à la place du natif,
// et ne change pas le nombre de champs pris en compte par la soumission implicite (touche Entrée).
const NO_FORM = 'df-hors-formulaire';

/**
 * Nom accessible (aria-label, aria-labelledby, étiquettes ou title), sans le texte des contrôles contenus.
 * Une étiquette englobante désigne désormais le champ visible, d'où la lecture des étiquettes des deux champs.
 */
function nameOf(input, visible) {
  const aria = input.getAttribute('aria-label');
  if (aria) return aria.trim();
  const ids = (input.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
  const byIds = ids.map((id) => document.getElementById(id)?.textContent || '').join(' ').trim();
  if (byIds) return byIds.replace(/\s+/g, ' ');
  const labels = new Set([...(input.labels || []), ...(visible?.labels || [])]);
  const texts = [...labels].map((label) => {
    const clone = label.cloneNode(true);
    clone.querySelectorAll('.df, .ss, .req, input, select, textarea, button, svg').forEach((n) => n.remove());
    return clone.textContent;
  });
  return texts.join(' ').replace(/\s+/g, ' ').replace(/\*\s*$/, '').trim() || input.getAttribute('title') || 'Date';
}

class DateField {
  constructor(native) {
    this.native = native;
    this.type = native.type;
    this.kind = DATE_KINDS[this.type];
    this.n = ++sequence;
    this.dirty = false;
    this.firing = false;
    this.validating = false;
    this.lastText = '';
    this.saved = { tabindex: native.getAttribute('tabindex'), ariaHidden: native.getAttribute('aria-hidden') };

    // Élément neutre : aucune règle existante (« .plan-pill>span », « .field input »…) ne le vise.
    this.wrapper = document.createElement('champ-date');
    this.wrapper.className = `df df-${this.type}`;
    native.before(this.wrapper);

    this.text = document.createElement('input');
    this.text.type = 'text';
    this.text.id = `df-text-${this.n}`;
    this.text.inputMode = 'numeric';
    this.text.autocomplete = 'off';
    this.text.spellcheck = false;
    this.text.placeholder = this.kind.placeholder;
    this.text.setAttribute('form', NO_FORM);
    this.hint = document.createElement('span');
    this.hint.id = `df-hint-${this.n}`;
    this.hint.className = 'sr-only';
    this.hint.textContent = this.kind.hint;
    this.text.setAttribute('aria-describedby', this.hint.id);

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'df-picker';
    this.button.tabIndex = -1; // comme l'icône du champ natif : le clavier saisit, Alt+↓ ouvre le sélecteur
    this.button.innerHTML = icon(this.kind.iconName, { size: 16 });
    this.button.hidden = !CAN_PICK;

    // Le champ texte vient en premier : une étiquette englobante le désigne comme son contrôle.
    this.wrapper.append(this.text, this.button, this.hint, native);
    native.classList.add('df-native');
    native.setAttribute('tabindex', '-1');
    native.setAttribute('aria-hidden', 'true');
    this.interceptValue();
    this.bind();
    this.refresh();
  }

  /** Une valeur posée par programme (input.value = …) met l'affichage à jour. */
  interceptValue() {
    if (!PROTO) return;
    const self = this;
    for (const prop of ['value', 'valueAsDate', 'valueAsNumber']) {
      const desc = Object.getOwnPropertyDescriptor(PROTO, prop);
      if (!desc?.set) continue;
      Object.defineProperty(this.native, prop, {
        configurable: true, enumerable: true,
        get() { return desc.get.call(this); },
        set(v) { desc.set.call(this, v); if (!self.firing) self.onNativeChanged(); },
      });
    }
  }

  /** Écrit la valeur native sans repasser par l'interception. */
  writeNative(value) {
    Object.getOwnPropertyDescriptor(PROTO, 'value').set.call(this.native, value);
  }

  bind() {
    const { native, text, button } = this;
    this.listeners = [];
    const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); this.listeners.push([target, type, fn, opts]); };

    on(text, 'input', (e) => this.onInput(e));
    on(text, 'change', () => this.commit());
    on(text, 'keydown', (e) => {
      // Entrée valide la saisie, sans soumettre : comme le champ date natif de Chromium (vérifié).
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.commit(); }
      if ((e.key === 'ArrowDown' && e.altKey) || e.key === 'F4') { e.preventDefault(); this.openPicker(); }
    });
    on(button, 'click', () => this.openPicker());
    // Sélecteur du système ou événement émis par une vue : l'affichage suit la valeur native.
    on(native, 'input', () => { if (!this.firing) this.onNativeChanged(); });
    on(native, 'change', () => { if (!this.firing) this.onNativeChanged(); });
    // Le champ natif ne garde jamais le focus, sauf pendant le message de validation du navigateur.
    on(native, 'invalid', () => { this.validating = true; text.setAttribute('aria-invalid', 'true'); });
    on(native, 'blur', () => { this.validating = false; });
    on(native, 'focus', () => { if (!this.validating) text.focus({ preventScroll: true }); });
    // Après le message de validation, le focus est encore sur le natif invisible : la frappe repart
    // dans le champ visible (ordre jj/mm/aaaa), jamais dans les segments du natif (ordre du navigateur).
    on(native, 'keydown', (e) => {
      if (e.key === 'Tab' || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      this.validating = false;
      text.focus({ preventScroll: true });
      if (e.key.length === 1 && !e.altKey) {
        text.setRangeText(e.key, text.selectionStart, text.selectionEnd, 'end');
        text.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: e.key }));
      }
    });
    if (native.form) on(native.form, 'reset', () => setTimeout(() => this.onNativeChanged()));

    this.observer = new MutationObserver(() => this.schedule());
    this.observer.observe(native, { attributes: true, attributeFilter: ['disabled', 'readonly', 'required', 'class', 'title', 'aria-label', 'value'] });
  }

  schedule() {
    if (this.pending) return;
    this.pending = true;
    queueMicrotask(() => { this.pending = false; if (this.native.isConnected) this.refresh(); });
  }

  onNativeChanged() {
    this.dirty = false;
    this.native.setCustomValidity('');
    this.text.removeAttribute('aria-invalid');
    this.refresh();
  }

  /** Masque : seulement pour un chiffre ajouté en fin de saisie, sur une saisie déjà au format du masque. */
  onInput(e) {
    this.dirty = true;
    const { text } = this;
    const atEnd = text.selectionStart === text.value.length;
    if (e.inputType === 'insertText' && /^\d$/.test(e.data || '') && atEnd && this.lastText === maskDigits(this.type, this.lastText)) {
      text.value = maskDigits(this.type, text.value);
    }
    this.lastText = text.value;
  }

  /** Valide la saisie (sortie du champ ou Entrée) et la reporte, en ISO, sur le champ natif. */
  commit() {
    if (!this.dirty) return;
    this.dirty = false;
    const { native, text } = this;
    const parsed = displayToIso(this.type, text.value);
    const next = parsed ?? '';
    native.setCustomValidity(parsed === null ? this.kind.invalid : '');
    if (parsed === null) text.setAttribute('aria-invalid', 'true'); else text.removeAttribute('aria-invalid');
    if (native.value !== next) {
      this.writeNative(next);
      this.fire();
    }
    if (parsed !== null) text.value = isoToDisplay(this.type, native.value);
    this.lastText = text.value;
  }

  fire() {
    this.firing = true;
    try {
      this.native.dispatchEvent(new Event('input', { bubbles: true }));
      this.native.dispatchEvent(new Event('change', { bubbles: true }));
    } finally { this.firing = false; }
  }

  openPicker() {
    if (!CAN_PICK || this.native.disabled || this.native.readOnly) return;
    this.commit();
    try { this.native.showPicker(); } catch { this.text.focus(); }
  }

  refresh() {
    const { native, text, button } = this;
    const classes = [...native.classList].filter((c) => c !== 'df-native');
    text.className = ['df-text', ...classes].join(' ');
    text.disabled = native.disabled;
    text.readOnly = native.readOnly;
    button.disabled = native.disabled || native.readOnly;
    if (native.required) text.setAttribute('aria-required', 'true'); else text.removeAttribute('aria-required');
    const name = nameOf(native, text);
    text.setAttribute('aria-label', name);
    button.setAttribute('aria-label', `${this.kind.picker} : ${name}`);
    button.title = this.kind.picker;
    const title = native.getAttribute('title');
    if (title) text.title = title; else text.removeAttribute('title');
    // Une saisie en cours n'est pas écrasée par une mise à jour d'attribut.
    if (!(this.dirty && document.activeElement === text)) {
      text.value = isoToDisplay(this.type, native.value);
      this.lastText = text.value;
    }
  }

  destroy() {
    this.observer?.disconnect();
    this.listeners.forEach(([t, type, fn, opts]) => t.removeEventListener(type, fn, opts));
    delete this.native.value; delete this.native.valueAsDate; delete this.native.valueAsNumber;
    const { tabindex, ariaHidden } = this.saved;
    if (tabindex === null) this.native.removeAttribute('tabindex'); else this.native.setAttribute('tabindex', tabindex);
    if (ariaHidden === null) this.native.removeAttribute('aria-hidden'); else this.native.setAttribute('aria-hidden', ariaHidden);
    instances.delete(this.native);
  }
}

/** Améliore un champ de date (sans effet s'il l'est déjà ou s'il porte data-native-date). */
export function enhanceDateField(input) {
  if (!PROTO || !(input instanceof HTMLInputElement) || !DATE_KINDS[input.type]) return null;
  if (instances.has(input)) return instances.get(input);
  if (!input.isConnected || input.closest('[data-native-date]')) return null;
  const instance = new DateField(input);
  instances.set(input, instance);
  return instance;
}

/** Améliore tous les champs de date contenus dans `root` (ou `root` lui-même). */
export function enhanceAllDateFields(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  if (root.matches?.(SELECTOR)) { enhanceDateField(root); return; }
  root.querySelectorAll(SELECTOR).forEach(enhanceDateField);
}

let watching = false;

/** Observe le document : tout champ de date inséré (page, modale, filtre) est amélioré une seule fois. */
export function watchDateFields(root = document.documentElement) {
  if (watching || !root || typeof MutationObserver === 'undefined') return;
  watching = true;
  new MutationObserver((records) => {
    let removed = false;
    for (const record of records) {
      for (const node of record.addedNodes) if (node.nodeType === 1) enhanceAllDateFields(node);
      if (record.removedNodes.length) removed = true;
    }
    if (removed) for (const [input, instance] of instances) if (!input.isConnected) instance.destroy();
  }).observe(root, { childList: true, subtree: true });
  enhanceAllDateFields(root);
}

// Installation automatique dans le navigateur (une seule ligne d'import dans js/app.js).
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') watchDateFields(document.documentElement);
