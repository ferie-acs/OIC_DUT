// Responsivité : tableaux de données lisibles sur téléphone et tablette, barres d'onglets défilantes.
//
// Règle unique pour toute l'application : sous 1280 px de fenêtre, un tableau de données (table.data-table)
// qui ne tient pas dans sa largeur disponible passe en « fiches empilées » : chaque ligne devient une fiche,
// la colonne principale en titre, chaque autre cellule précédée du libellé de sa colonne. Aucune donnée ni
// action n'est retirée : le DOM reste celui du tableau (mêmes lignes, mêmes boutons, mêmes data-*), seule la
// présentation change (classe .tc-stacked, styles en fin de css/shell-b2f.css).
// Au-delà de 1280 px rien ne change : un tableau trop large y garde son défilement horizontal.
//
// Amélioration progressive, globale et idempotente, sur le modèle de searchable-select.js et date-field.js :
// - chaque cellule reçoit data-label (texte de l'en-tête de sa colonne, colspan compris) ;
// - la colonne principale est celle dont l'en-tête porte data-primary, sinon la première ;
// - la colonne d'actions (en-tête vide ou « Actions ») et les cellules qui couvrent toute la ligne
//   (colspan : groupe, ligne vide, ligne repliable) occupent toute la largeur de la fiche ;
// - les rôles ARIA du tableau sont posés explicitement : un tableau affiché en blocs les perd sinon ;
// - exclusion : matrices denses (.d1-matrix, habilitations) et tout tableau marqué data-no-stack,
//   qui gardent le défilement horizontal (première colonne figée en CSS).

const SELECTOR = 'table.data-table';
const EXCLUDED = '.d1-matrix, [data-no-stack]';
/** Fenêtre à partir de laquelle on est « au bureau » : aucune transformation. */
export const DESKTOP_MIN = 1280;
const ACTION_LABEL = /^actions?$/i;

/** Libellés de colonnes d'après la première ligne d'en-tête (colspan déplié). Fonction pure, testable. */
export function columnLabels(headCells) {
  const labels = [];
  for (const th of headCells) {
    const text = (th.dataset?.label ?? th.textContent ?? '').replace(/\s+/g, ' ').trim();
    const primary = th.hasAttribute?.('data-primary') || false;
    const span = Math.max(1, Number(th.colSpan) || 1);
    for (let i = 0; i < span; i++) labels.push({ text, primary });
  }
  return labels;
}

/** Index de la colonne principale : en-tête marqué data-primary, sinon la première colonne. */
export function primaryIndex(labels) {
  const i = labels.findIndex((l) => l.primary);
  return i >= 0 ? i : 0;
}

/** Vrai pour une colonne d'actions : en-tête vide ou « Action(s) ». */
export function isActionLabel(text) {
  return !String(text || '').trim() || ACTION_LABEL.test(String(text).trim());
}

function setRole(el, role) { if (!el.hasAttribute('role')) el.setAttribute('role', role); }

/** Pose libellés, colonne principale et rôles ARIA sur un tableau. Sans effet sur une matrice exclue. */
export function labelTable(table) {
  if (!(table instanceof HTMLTableElement) || table.matches(EXCLUDED)) return;
  const headRow = table.tHead?.rows[0];
  if (!headRow) return;
  const labels = columnLabels([...headRow.cells]);
  if (!labels.length) return;
  const main = primaryIndex(labels);
  // En-têtes interactifs (tri, case « tout cocher ») : ils restent affichés en barre au-dessus des fiches.
  table.classList.toggle('tc-head-actions', !!table.tHead.querySelector('button, a[href], input, select'));
  setRole(table, 'table');
  for (const group of [table.tHead, ...table.tBodies, table.tFoot].filter(Boolean)) {
    setRole(group, 'rowgroup');
    for (const row of group.rows) {
      setRole(row, 'row');
      let col = 0;
      for (const cell of row.cells) {
        const span = Math.max(1, Number(cell.colSpan) || 1);
        if (group === table.tHead) setRole(cell, 'columnheader');
        else {
          setRole(cell, cell.tagName === 'TH' ? 'rowheader' : 'cell');
          const label = labels[col]?.text ?? '';
          const full = span > 1 && span >= labels.length - 1;
          cell.classList.toggle('tc-full', full);
          cell.classList.toggle('tc-primary', !full && col === main);
          const actions = !full && col !== main && isActionLabel(label);
          cell.classList.toggle('tc-actions', actions);
          // Action réduite à une icône (chevron « ouvrir ») : posée en haut à droite de la fiche, sans ligne à elle.
          cell.classList.toggle('tc-icon', actions && !cell.textContent.trim() && !!cell.querySelector('a, button, svg'));
          if (full || isActionLabel(label)) cell.removeAttribute('data-label');
          else cell.setAttribute('data-label', label);
        }
        col += span;
      }
    }
  }
}

/** Choisit la présentation : fiches si la fenêtre est sous le seuil bureau et que le tableau déborde. */
export function layoutTable(table) {
  if (!(table instanceof HTMLTableElement) || !table.isConnected) return;
  if (table.matches(EXCLUDED) || window.innerWidth >= DESKTOP_MIN) { table.classList.remove('tc-stacked'); return; }
  const box = table.parentElement;
  if (!box) return;
  table.classList.remove('tc-stacked');
  const overflow = table.scrollWidth > box.clientWidth + 2;
  table.classList.toggle('tc-stacked', overflow);
}

/* ===== Barres d'onglets défilantes =====
   Sur téléphone, une barre d'onglets trop longue défile horizontalement (.tabs, .tabs-underline). Après un
   nouveau rendu, elle revient au début et l'onglet actif peut se retrouver caché à droite : on le ramène
   dans la partie visible de la barre, sans faire défiler la page. */
const TAB_BARS = '.tabs, .tabs-underline';
const ACTIVE_TAB = '.active, [aria-selected="true"], [aria-current="page"]';

/** Décalage horizontal qui centre l'onglet actif dans sa barre ; 0 s'il est déjà entièrement visible. */
export function tabScrollDelta(barLeft, barWidth, tabLeft, tabWidth) {
  if (tabLeft >= barLeft && tabLeft + tabWidth <= barLeft + barWidth) return 0;
  return Math.round(tabLeft - barLeft - (barWidth - tabWidth) / 2);
}

function revealActiveTab(bar) {
  if (!(bar instanceof HTMLElement) || window.innerWidth >= DESKTOP_MIN || bar.scrollWidth <= bar.clientWidth + 1) return;
  const tab = bar.querySelector(ACTIVE_TAB);
  if (!tab) return;
  const b = bar.getBoundingClientRect(); const t = tab.getBoundingClientRect();
  const delta = tabScrollDelta(b.left, b.width, t.left, t.width);
  if (delta) bar.scrollLeft += delta;
}

/* ===== Grilles d'indicateurs et de graphiques : pas de case vide en fin de bandeau =====
   Quand le nombre de tuiles n'est pas un multiple du nombre de colonnes (5 tuiles sur 2 colonnes, 3 graphiques
   sur 2 colonnes), la dernière ligne laisse une case vide encadrée. Sous le seuil bureau, la dernière tuile
   s'étend jusqu'au bout de sa ligne. Le nombre de colonnes est lu sur la grille rendue (media queries, :has,
   tuiles déjà étendues), jamais supposé. */
const GRIDS = '.main-content :is(.kpi-grid, .charts-grid, .st-two, .admin-role-grid, .sup-kpis)';

/** Colonne de départ (1-based) à étendre jusqu'à la fin, ou 0 si la dernière ligne est complète. */
export function fillStart(trackEnds, itemLeft, itemRight, tolerance = 2) {
  if (trackEnds.length < 2) return 0;
  const endIndex = trackEnds.findIndex((end) => itemRight <= end + tolerance);
  if (endIndex < 0 || endIndex === trackEnds.length - 1) return 0;
  // Colonne de départ : première piste dont la fin dépasse le bord gauche de la tuile.
  const startIndex = trackEnds.findIndex((end) => end > itemLeft + tolerance);
  return startIndex + 1;
}

function fillGrid(grid) {
  const items = [...grid.children].filter((c) => c.getClientRects().length);
  const last = items[items.length - 1];
  grid.querySelectorAll(':scope > .tc-fill').forEach((c) => { c.classList.remove('tc-fill'); c.style.removeProperty('--tc-col-start'); });
  if (!last || window.innerWidth >= DESKTOP_MIN) return;
  const cs = getComputedStyle(grid);
  const tracks = cs.gridTemplateColumns.split(' ').map(parseFloat).filter((n) => Number.isFinite(n));
  if (tracks.length < 2) return;
  const gap = parseFloat(cs.columnGap) || 0;
  const g = grid.getBoundingClientRect();
  let x = g.left + grid.clientLeft + (parseFloat(cs.paddingLeft) || 0);
  const ends = tracks.map((w, i) => { x += w + (i ? gap : 0); return x; });
  const r = last.getBoundingClientRect();
  const start = fillStart(ends, r.left, r.right);
  if (start) { last.style.setProperty('--tc-col-start', String(start)); last.classList.add('tc-fill'); }
}

const pending = new Set();
const pendingBars = new Set();
const pendingGrids = new Set();
let frame = 0;
// Seule une variation de LARGEUR relance la mesure : le passage en fiches change la hauteur, ce qui ne doit pas
// déclencher de nouvelle évaluation. On observe le conteneur (rotation, menu, fenêtre) et le tableau lui-même
// (contenu chargé après coup, police web arrivée après la première mesure) ; l'évaluation ne dépend que de la
// largeur du conteneur, elle converge en une passe.
const lastWidth = new WeakMap();
const resizeObserver = typeof ResizeObserver !== 'undefined'
  ? new ResizeObserver((entries) => {
    for (const e of entries) {
      const w = Math.round(e.contentRect.width);
      if (lastWidth.get(e.target) === w) continue;
      lastWidth.set(e.target, w);
      if (e.target.matches(SELECTOR)) pending.add(e.target);
      else e.target.querySelectorAll(':scope > table.data-table').forEach((t) => pending.add(t));
    }
    if (pending.size) schedule();
  })
  : null;
const observed = new WeakSet();

function flush() {
  frame = 0;
  const tables = [...pending]; pending.clear();
  for (const table of tables) {
    if (!table.isConnected) continue;
    labelTable(table);
    const box = table.parentElement;
    if (resizeObserver && box && !observed.has(box)) { observed.add(box); resizeObserver.observe(box); }
    if (resizeObserver && !observed.has(table)) { observed.add(table); resizeObserver.observe(table); }
  }
  // Mesures groupées après l'étiquetage : une seule passe de mise en page par image.
  for (const table of tables) layoutTable(table);
  const grids = [...pendingGrids]; pendingGrids.clear();
  for (const grid of grids) if (grid.isConnected) fillGrid(grid);
  const bars = [...pendingBars]; pendingBars.clear();
  for (const bar of bars) if (bar.isConnected) revealActiveTab(bar);
}

function schedule() { if (!frame) frame = requestAnimationFrame(flush); }

function collect(node) {
  if (node.nodeType !== 1) return;
  const own = node.closest?.(SELECTOR);
  if (own) pending.add(own);
  node.querySelectorAll?.(SELECTOR).forEach((t) => pending.add(t));
  if (node.matches?.(TAB_BARS)) pendingBars.add(node);
  node.querySelectorAll?.(TAB_BARS).forEach((b) => pendingBars.add(b));
  const grid = node.closest?.(GRIDS); if (grid) pendingGrids.add(grid);
  node.querySelectorAll?.(GRIDS).forEach((gr) => pendingGrids.add(gr));
}

/** Prépare tous les tableaux contenus dans `root`. */
export function enhanceAllTables(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  if (root.nodeType === 1) collect(root); else root.querySelectorAll(SELECTOR).forEach((t) => pending.add(t));
  schedule();
}

let watching = false;

/** Observe le document : tout tableau inséré ou dont les lignes sont réécrites est (re)préparé. */
export function watchTables(root = document.documentElement) {
  if (watching || !root || typeof MutationObserver === 'undefined') return;
  watching = true;
  // childList seulement : les tbody sont réécrits par les vues ; nos propres modifications (attributs, classes)
  // ne relancent donc pas l'observateur.
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.target.nodeType === 1 && record.target.closest?.(SELECTOR)) pending.add(record.target.closest(SELECTOR));
      for (const node of record.addedNodes) collect(node);
    }
    if (pending.size || pendingBars.size || pendingGrids.size) schedule();
  }).observe(root, { childList: true, subtree: true });
  // Passage d'un seuil de fenêtre (rotation, redimensionnement) : réévaluer tous les tableaux visibles.
  window.addEventListener('resize', () => { document.querySelectorAll(SELECTOR).forEach((t) => pending.add(t)); document.querySelectorAll(TAB_BARS).forEach((b) => pendingBars.add(b)); document.querySelectorAll(GRIDS).forEach((gr) => pendingGrids.add(gr)); schedule(); }, { passive: true });
  enhanceAllTables(root);
  // Police web chargée après la première mesure : les largeurs de texte changent.
  document.fonts?.ready?.then(() => { document.querySelectorAll(SELECTOR).forEach((t) => pending.add(t)); schedule(); });
}

// Installation automatique dans le navigateur (une seule ligne d'import dans js/app.js).
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') watchTables(document.documentElement);
