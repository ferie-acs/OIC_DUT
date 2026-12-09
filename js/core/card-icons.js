// Filigrane des cartes d'indicateurs : l'icône propre à la carte, en grand et grisée, posée dans le coin.
// Si la carte n'a pas d'icône, on lui en attribue une d'après son titre.
// Porté par les compteurs du planning, du centre d'actions et les cartes d'indicateurs des tableaux de bord (comme sur la B2F) ;
// graphiques, tableaux, listes, cartes et bandeaux n'en portent pas.
import { icon } from './icons.js';
import { upgradeCardIcons } from './icon-art.js';

const CARD_SELECTOR = '.plan-summary > div, .ac-metric, .kpi-trend-card';
const OWN_ICON = '.kpi-icon img, .ac-icon img, .plan-summary-icon img, .kpi-icon svg, .ac-icon svg, .plan-summary-icon svg, .card-header svg, .chart-head svg, .ant-pin svg, .sup-avatar svg, :scope > svg, h3 svg, h2 svg';
const RULES = [
  [/→|d[ée]lai|transit|expir/i, 'clock'],
  [/rejet|refus/i, 'xCircle'],
  [/danger|fraude|faux/i, 'alertTriangle'],
  [/brouillon/i, 'edit'],
  [/soumi/i, 'upload'],
  [/premier passage|valid|couverture/i, 'checkCircle'],
  [/cr[ée]{2}s?\b|cr[ée]ation/i, 'plus'],
  [/marchandise|tonnage|emballage|remplissage/i, 'package'],
  [/scan/i, 'scan'],
  [/contr[ôo]le|scan|verdict|refus|tampon|signature|qr/i, 'shield'],
  [/antenne|carte|zone|localis|corridor/i, 'map'],
  [/transport|camion|v[ée]hicule|trajet|planning|chronologie|livraison|route/i, 'truck'],
  [/incident|alerte|anomalie|piège|risque|attente/i, 'alertTriangle'],
  [/journal|audit|activit|historique|récent|dernier|connexion|usage|heure|jour/i, 'clock'],
  [/partenaire|plage|num[ée]ro|ressource|op[ée]ration/i, 'layers'],
  [/équipement|mat[ée]riel|panne|d[ée]pannage/i, 'wrench'],
  [/chauffeur|utilisateur|compte|agent|équipe|chef|tiers|exp[ée]diteur|destinataire|acteur/i, 'users'],
  [/qualit|complét|validé|check|résumé|récapitulatif/i, 'checkCircle'],
  [/statist|évolution|graph|répartition|mois|recette|montant|factur|tonnage|indicateur|comparer|score|tableau/i, 'barChart'],
  [/dut|document|dossier|brouillon|pièce|impression/i, 'file'],
];

/** Icône déduite d'un libellé (« Validés » → checkCircle, « Expirent sous 7 jours » → clock…). */
export function iconForLabel(text) {
  for (const [re, name] of RULES) if (re.test(text)) return name;
  return 'file';
}

function guessIcon(card) {
  return iconForLabel((card.querySelector('h1, h2, h3, .kpi-label, .card-header, .chart-head, .overline, .context-label, strong')?.textContent || card.textContent || '').trim());
}

export function decorateCard(card) {
  if (!(card instanceof HTMLElement) || card.querySelector(':scope > .card-watermark')) return;
  if (card.closest('.modal-card, .toast, .leaflet-container')) return;
  const own = card.querySelector(OWN_ICON);
  const mark = document.createElement('span');
  mark.className = 'card-watermark'; mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = own ? own.outerHTML : icon(guessIcon(card), { size: 140 });
  if (own instanceof HTMLImageElement) mark.classList.add('is-art'); // illustration déjà posée : le filigrane la reprend telle quelle
  card.appendChild(mark);
}

export function decorateCards(root = document) {
  root.querySelectorAll(CARD_SELECTOR).forEach(decorateCard);
}

/** Observe le rendu des vues : toute nouvelle carte reçoit son filigrane. */
export function watchCards(root) {
  if (!root || !('MutationObserver' in window)) return;
  let pending = null;
  const schedule = () => { if (pending) return; pending = requestAnimationFrame(() => { pending = null; decorateCards(root); upgradeCardIcons(root); }); };
  new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
  decorateCards(root);
  upgradeCardIcons(root);
}
