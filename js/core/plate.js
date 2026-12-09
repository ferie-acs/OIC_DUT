// Plaque d'immatriculation au gabarit ivoirien (styles : css/shell-b2f.css, classe .plate).
// Un seul rendu pour toute l'application : fiche DUT (grande) et listes, tableaux, planning (réduite).
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value).replace(/[&<>"']/g, c => ESCAPES[c]);

/**
 * @param {string|null|undefined} value immatriculation saisie ; vide ou absente : rend `fallback` en texte simple.
 * @param {{ fallback?: string }} [options]
 */
export function plate(value, { fallback = '—' } = {}) {
  const text = String(value ?? '').trim();
  if (!text) return escape(fallback);
  return `<span class="plate plate-sm" aria-label="Immatriculation ${escape(text)}">${escape(text)}</span>`;
}
