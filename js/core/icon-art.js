// Illustrations en volume (style Bourse de Fret, couleurs du logo OIC) qui remplacent les icônes au trait
// dans le menu et sur les cartes. Une illustration par nom d'icône : assets/icons/nav/items/<nom>.png.
// Une icône sans illustration reste au trait : rien ne casse si le jeu est incomplet.
const ART = new Set([
  'alertCircle', 'alertTriangle', 'anchor', 'archive', 'arrowLeftRight', 'ban', 'banknote', 'barChart', 'bell', 'building', 'building2', 'calendar', 'checkCircle', 'clipboardList', 'clock', 'coins', 'dashboard', 'edit', 'factory', 'file', 'flag', 'gauge', 'handshake', 'inbox', 'info', 'keyRound', 'layers', 'list', 'mail', 'map', 'mapPin', 'megaphone', 'messageSquare', 'monitor', 'package', 'plus', 'power', 'receipt', 'scale', 'scan', 'shield', 'target', 'trainFront', 'trash', 'trendingUp', 'truck', 'undo2', 'upload', 'user', 'userCheck', 'userX', 'users', 'wallet', 'warehouse', 'wrench', 'xCircle',
]);
const ART_HOSTS = '.kpi-icon, .st-kpi-icon, .ac-icon, .plan-summary-icon, .dg-kpi-icon, .stat-icon, .card-watermark';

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
    if (!svg || !hasArt(svg.dataset.icon)) return;
    const img = document.createElement('img');
    img.src = artSrc(svg.dataset.icon); img.alt = ''; img.decoding = 'async'; img.className = 'card-art';
    svg.replaceWith(img);
    host.classList.add('is-art');
  });
}
