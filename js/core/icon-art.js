// Illustrations en volume (style Bourse de Fret, couleurs du logo OIC) qui remplacent les icônes au trait
// dans le menu et sur les cartes. Une illustration par nom d'icône : assets/icons/nav/items/<nom>.png.
// Une icône sans illustration reste au trait : rien ne casse si le jeu est incomplet.
const ART = new Set([
  'alertCircle', 'alertTriangle', 'anchor', 'archive', 'arrowLeftRight', 'ban', 'banknote', 'barChart', 'bell', 'building', 'building2', 'calendar', 'checkCircle', 'clipboardList', 'clock', 'coins', 'dashboard', 'edit', 'factory', 'file', 'flag', 'gauge', 'handshake', 'inbox', 'info', 'keyRound', 'layers', 'list', 'mail', 'map', 'mapPin', 'megaphone', 'messageSquare', 'monitor', 'package', 'plus', 'power', 'receipt', 'scale', 'scan', 'shield', 'target', 'trainFront', 'trash', 'trendingUp', 'truck', 'undo2', 'upload', 'user', 'userCheck', 'userX', 'users', 'wallet', 'warehouse', 'wrench', 'xCircle',
]);
// Icônes sans illustration propre : elles empruntent celle du même sens (soumettre = dépôt, document = fichier…).
const ALIAS = { arrowRight: 'upload', send: 'upload', fileText: 'file', fileCheck: 'checkCircle', check: 'checkCircle', checkCircle2: 'checkCircle', x: 'xCircle', trash2: 'trash', pencil: 'edit', mapPinned: 'mapPin', alertOctagon: 'alertTriangle', history: 'clock', timer: 'clock', hourglass: 'clock', creditCard: 'wallet', lock: 'keyRound', settings: 'wrench', route: 'map', navigation: 'map', pause: 'ban', eye: 'scan', search: 'scan', qrCode: 'scan', download: 'inbox', refresh: 'undo2', rotateCcw: 'undo2' };
const artName = name => (ART.has(name) ? name : ALIAS[name] && ART.has(ALIAS[name]) ? ALIAS[name] : null);
// Pastilles de cartes, filigranes, lignes de liste (activité, priorités, centre d'actions) et boutons de raccourci.
const ART_HOSTS = '.kpi-icon, .st-kpi-icon, .ac-icon, .plan-summary-icon, .dg-kpi-icon, .stat-icon, .card-watermark, .activity-icon, .priority-icon, .ac-row-icon, .shortcut-link';

export const hasArt = name => ART.has(name);
export const artSrc = name => `assets/icons/nav/items/${name}.png`;

/** Balise de l'illustration : décorative, le libellé voisin porte le sens (texte alternatif vide). */
export function artImg(name, cls, size) {
  return `<img class="${cls}" src="${artSrc(name)}" alt="" width="${size}" height="${size}" decoding="async">`;
}

/** Remplace, dans les pastilles et filigranes de cartes, l'icône au trait par son illustration quand elle existe. */
export function upgradeCardIcons(root = document) {
  root.querySelectorAll(ART_HOSTS).forEach(host => {
    if (host.classList.contains('is-art')) return;
    const svg = host.querySelector(':scope > svg[data-icon]');
    const name = svg && artName(svg.dataset.icon);
    if (!name) return;
    const img = document.createElement('img');
    img.src = artSrc(name); img.alt = ''; img.decoding = 'async'; img.className = 'card-art';
    svg.replaceWith(img);
    host.classList.add('is-art');
  });
}
