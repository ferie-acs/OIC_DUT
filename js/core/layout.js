import { settings } from '../services/settings.service.js';
import { readObject, writeObject } from './storage.js';
import { searchDocuments, documentUrl, computeInsights, visibleDuts } from '../services/insights.service.js';
import { icon, hasIcon } from './icons.js';
import { hasArt, artImg } from './icon-art.js';
import { initials, escapeHtml } from './utils.js';
import { logout } from './auth.js';
import { navigate } from './router.js';
import { ROLE_LABELS } from './constants.js';
import { createDraft } from '../services/dut.service.js';
import { lotD1NavSections } from './nav-lot-d1.js'; // Lot d1
import { can } from './permissions.js';

let shellEvents;

const NAV_SECTIONS_BY_ROLE = {
  PARTNER_ADMIN: [
    { label: 'Pilotage', items: [{ path: '/partner/dashboard', label: 'Tableau de bord', icon: 'dashboard' }] },
    { label: 'Documents', items: [
      { path: '/partner/dut', label: 'Mes DUT', icon: 'file' },
      { action: 'new-dut', label: 'Nouveau DUT', icon: 'plus' },
    ] },
    { label: 'Ressources', items: [
      { path: '/partner/operations', label: 'Opérations & plages', icon: 'layers' },
      { path: '/partner/referentials', label: 'Référentiels', icon: 'users' },
    ] },
    { label: 'Réseau', items: [{ path: '/partner/antennas', label: 'Carte des antennes', icon: 'map' }] },
  ],
  PARTNER_EDITOR: [
    { label: 'Pilotage', items: [{ path: '/partner/dashboard', label: 'Tableau de bord', icon: 'dashboard' }] },
    { label: 'Documents', items: [
      { path: '/partner/dut', label: 'Mes DUT', icon: 'file' },
      { action: 'new-dut', label: 'Nouveau DUT', icon: 'plus' },
    ] },
    { label: 'Ressources', items: [{ path: '/partner/operations', label: 'Opérations & plages', icon: 'layers' }] },
    { label: 'Réseau', items: [{ path: '/partner/antennas', label: 'Carte des antennes', icon: 'map' }] },
  ],
  ANTENNA_AGENT: [
    { label: 'Pilotage', items: [{ path: '/antenna/dashboard', label: 'Tableau de bord', icon: 'dashboard' }] },
  ],
  OIC_ADMIN: [
    { label: 'Pilotage', items: [{ path: '/oic/dashboard', label: 'Dashboard national', icon: 'dashboard' }, { path: '/oic/statistiques', label: 'Statistiques', icon: 'barChart' }] },
  ],
  TRANSPORTEUR: [
    { label: 'Pilotage', items: [{ path: '/transporteur/dashboard', label: 'Tableau de bord', icon: 'dashboard' }] },
  ],
  // Lot d2 : menu propre du rôle Caisse et comptabilité OIC
  CASHIER: [
    { label: 'Caisse', items: [
      { path: '/caisse/paiements', label: 'Encaissements', icon: 'wallet' },
      { path: '/caisse/ventes', label: 'Ventes de références', icon: 'receipt' },
      { path: '/rapprochement', label: 'Rapprochement', icon: 'scale' },
    ] },
  ],
  // Fin lot d2
  // Lot d5 : pilotage de la Direction générale
  DIRECTION: [
    { label: 'Pilotage', items: [{ path: '/direction/tableau-de-bord', label: 'Tableau de bord', icon: 'dashboard' }, { path: '/direction/antennes', label: 'Suivi des antennes', icon: 'trendingUp' }, { path: '/direction/statistiques', label: 'Statistiques', icon: 'barChart' }] },
    { label: 'Objectifs', items: [{ path: '/direction/objectifs', label: 'Contrats d’objectifs', icon: 'target' }, { path: '/direction/actions', label: 'Actions correctives', icon: 'clipboardList' }, { path: '/direction/indicateurs', label: 'Indicateurs', icon: 'barChart' }] },
    { label: 'Ressources humaines', items: [{ path: '/direction/agents', label: 'Agents', icon: 'users' }] },
    { label: 'Gouvernance', items: [{ path: '/direction/documents', label: 'Documents', icon: 'file' }, { path: '/direction/reunions', label: 'Réunions et décisions', icon: 'calendar' }, { path: '/direction/contrats', label: 'Contrats et conventions', icon: 'handshake' }] },
  ],
};

// Lot d2 : entrées ajoutées aux menus existants (section existante complétée, sinon créée en fin de menu)
const LOT_D2_NAV = {
  OIC_ADMIN: [
    { label: 'Réseau', items: [{ path: '/oic/reseau/antennes', label: 'Gestion des antennes', icon: 'building' }, { path: '/reseau/sites', label: 'Sites', icon: 'mapPin' }] },
    { label: 'Ressources', items: [{ path: '/oic/plages', label: 'Stock et transferts', icon: 'arrowLeftRight' }] },
    { label: 'Caisse', items: [{ path: '/caisse/paiements', label: 'Encaissements', icon: 'wallet' }, { path: '/caisse/ventes', label: 'Ventes de références', icon: 'receipt' }, { path: '/rapprochement', label: 'Rapprochement', icon: 'scale' }] },
  ],
  ANTENNA_AGENT: [
    { label: 'Ressources', items: [{ path: '/antenna/stock', label: 'Stock de numéros', icon: 'layers' }, { path: '/caisse/paiements', label: 'Encaissements', icon: 'wallet' }, { path: '/reseau/sites', label: 'Sites de l’antenne', icon: 'mapPin' }] },
  ],
  PARTNER_ADMIN: [
    { label: 'Ressources', items: [{ path: '/rapprochement', label: 'Rapprochement', icon: 'scale' }] },
  ],
};
function addLotD2Nav(sections, role) {
  (LOT_D2_NAV[role] || []).forEach((extra) => {
    const existing = sections.find((s) => s.label === extra.label);
    if (existing) existing.items.push(...extra.items); else sections.push({ label: extra.label, items: [...extra.items] });
  });
}
// Fin lot d2

// Lot d3 : cycle de vie du DUT et contrôle
NAV_SECTIONS_BY_ROLE.TRANSPORTEUR.push({ label: 'Documents', items: [
  { action: 'new-dut', label: 'Nouveau DUT', icon: 'plus' },
  { path: '/transporteur/references', label: 'Mes références', icon: 'wallet' },
] });
NAV_SECTIONS_BY_ROLE.ANTENNA_AGENT.push({ label: 'Guichet', items: [
  { path: '/antenna/guichet', label: 'Saisie au guichet', icon: 'plus' },
  { path: '/antenna/archives', label: 'Contrôle et archives', icon: 'archive' },
] });
NAV_SECTIONS_BY_ROLE.OIC_ADMIN.push({ label: 'Archives', items: [{ path: '/oic/archives', label: 'Archives des antennes', icon: 'archive' }] });

// Repère visuel de chaque groupe du menu : icône Lucide et teinte de pastille (voir css/shell-b2f.css, classes .tone-*).
const GROUP_META = {
  'Pilotage': ['compass', 'blue'], 'Documents': ['file', 'orange'], 'Ressources': ['layers', 'green'], 'Réseau': ['map', 'teal'],
  'Mon entreprise': ['building2', 'navy'], 'Assistance': ['lifeBuoy', 'rose'], 'Découvrir': ['guide', 'amber'], 'Mon compte': ['user', 'blue'],
  'Caisse': ['wallet', 'green'], 'Guichet': ['monitor', 'orange'], 'Terrain': ['megaphone', 'amber'], 'Objectifs': ['target', 'orange'],
  'Ressources humaines': ['users', 'teal'], 'Gouvernance': ['landmark', 'navy'], 'Exploitation': ['wrench', 'amber'], 'Recettes': ['coins', 'green'],
  'Supervision': ['eye', 'teal'], 'Administration': ['settings', 'navy'], 'Acteurs': ['handshake', 'orange'], 'Archives': ['archive', 'navy'],
  'Pilotage de la Direction': ['trendingUp', 'rose'],
};
const DEFAULT_GROUP_META = ['layers', 'blue'];
// Illustration en volume de chaque groupe, dans le style de la Bourse de Fret (assets/icons/nav/<nom>.png).
// Un groupe sans illustration garde sa pastille et son icône au trait.
const GROUP_ART = {
  'Pilotage': 'pilotage', 'Documents': 'documents', 'Ressources': 'ressources', 'Réseau': 'reseau',
  'Mon entreprise': 'entreprise', 'Assistance': 'assistance', 'Découvrir': 'decouvrir', 'Mon compte': 'compte',
  'Caisse': 'caisse', 'Guichet': 'guichet', 'Terrain': 'terrain', 'Objectifs': 'objectifs',
  'Ressources humaines': 'rh', 'Gouvernance': 'gouvernance', 'Exploitation': 'exploitation', 'Recettes': 'recettes',
  'Supervision': 'supervision', 'Administration': 'administration', 'Acteurs': 'acteurs', 'Archives': 'archives',
  'Pilotage de la Direction': 'direction',
};
function groupMeta(label) {
  const [iconName, tone] = GROUP_META[label] || DEFAULT_GROUP_META;
  return { iconName: hasIcon(iconName) ? iconName : DEFAULT_GROUP_META[0], tone, art: GROUP_ART[label] || '' };
}
/** Icône d'une entrée de sous-menu : illustration en volume si elle existe, sinon icône au trait. */
const itemIcon = name => hasArt(name) ? artImg(name, 'nav-art', 22) : icon(name, { size: 16 });
/** Illustration décorative d'un groupe : le libellé voisin porte le sens, d'où le texte alternatif vide. */
const groupArt = (art, cls, size) => `<img class="${cls}" src="assets/icons/nav/${art}.png" alt="" width="${size}" height="${size}" decoding="async">`;

// Conseil « À retenir » du bas de la barre latérale, propre au métier de chaque rôle.
const SIDEBAR_TIPS = {
  PARTNER_ADMIN: 'Un DUT n’est valable sur la route qu’une fois validé par l’antenne. Soumettez le dossier complet avant le départ du camion.',
  PARTNER_EDITOR: 'Un DUT n’est valable sur la route qu’une fois validé par l’antenne. Soumettez le dossier complet avant le départ du camion.',
  ANTENNA_AGENT: 'Un rejet porte toujours un motif : le partenaire s’en sert pour corriger son dossier et le soumettre à nouveau.',
  TRANSPORTEUR: 'Déclarez le départ et la livraison au fil du trajet : le suivi du DUT se met à jour pour tous les acteurs.',
  OIC_ADMIN: 'Chaque action sur un DUT est inscrite au journal, qui ne se modifie jamais : c’est lui qui fait foi en cas de litige.',
  DIRECTION: 'Les indicateurs sont calculés à partir des données enregistrées par les antennes et les partenaires, sans ressaisie.',
  CASHIER: 'Rapprochez les encaissements et les ventes de références en fin de journée : tout écart apparaît dans le rapprochement.',
};
const DEFAULT_SIDEBAR_TIP = 'Du document à la route, chaque étape de votre DUT est enregistrée.';

const EXPANDED_SECTIONS_KEY = 'dut_nav_expanded';
let headingObserver;

/**
 * En-tête de page commun : sur-titre, puis titre précédé de l'icône de la page dans une pastille.
 * Les vues se redessinent elles-mêmes (filtres, onglets, rendu asynchrone) : un observateur réapplique l'habillage.
 */
function watchPageHeading(main, { iconName, tone, overline, art }) {
  headingObserver?.disconnect();
  const apply = () => {
    const title = main.querySelector('h1');
    if (!title || title.querySelector(':scope > .page-title-icon') || title.closest('.card, .empty-state')) return;
    title.classList.add('page-title');
    title.insertAdjacentHTML('afterbegin', art
      ? `<span class="page-title-icon is-art" aria-hidden="true">${groupArt(art, 'page-title-art', 34)}</span>`
      : `<span class="page-title-icon tone-${tone}" aria-hidden="true">${icon(iconName, { size: 20 })}</span>`);
    const head = title.parentElement;
    head.classList.add('page-heading');
    if (overline && !head.querySelector(':scope > .overline, :scope > .sup-back')) title.insertAdjacentHTML('beforebegin', `<span class="overline">${escapeHtml(overline)}</span>`);
  };
  apply();
  if (!('MutationObserver' in window)) return;
  headingObserver = new MutationObserver(apply);
  headingObserver.observe(main, { childList: true, subtree: true });
}

/** Sections du menu dépliées par l'utilisateur (libellés). Par défaut tout est replié, sauf la section de la page ouverte. */
function readExpandedSections() {
  const value = readObject(EXPANDED_SECTIONS_KEY, []);
  return Array.isArray(value) ? value.filter(name => typeof name === 'string') : [];
}

function appRoot() {
  return document.getElementById('app');
}

function isActive(navPath, currentPath) {
  if (navPath === currentPath) return true;
  if (navPath !== '/' && currentPath.startsWith(`${navPath}/`)) return true;
  return false;
}

export function renderAppShell(user, currentPath, breadcrumbItems = []) {
  shellEvents?.abort();
  shellEvents = new AbortController();
  const root = appRoot();
  document.documentElement.dataset.theme = readObject('dut_theme', 'light');
  const sections = (NAV_SECTIONS_BY_ROLE[user.role] || []).map(section => ({ ...section, items: [...section.items] }));
  if (sections.length && can(user, 'dut.view')) sections[0].items.push({ path: '/planning', label: 'Planning des trajets', icon: 'truck' });
  if (sections.length && can(user, 'dut.view')) sections[0].items.push({ path: '/actions', label: 'Centre d’actions', icon: 'checkCircle' });
  sections.push({ label: 'Découvrir', items: [{ path: '/decouvrir', label: 'Comment fonctionne le DUT', icon: 'file' }] });
  if (user.role === 'OIC_ADMIN') sections.push({ label: 'Supervision', items: [{ path: '/oic/supervision/antennes', label: 'Antennes', icon: 'map' }, { path: '/oic/supervision/partenaires', label: 'Partenaires', icon: 'layers' }, { path: '/oic/supervision/controleurs', label: 'Agents de contrôle', icon: 'shield' }, { path: '/oic/supervision/transporteurs', label: 'Transporteurs', icon: 'truck' }] });
  if (user.role === 'OIC_ADMIN') sections.push({ label: 'Ressources', items: [{ path: '/oic/operations', label: 'Demandes de plages', icon: 'layers' }, { path: '/oic/antennas', label: 'Carte des antennes', icon: 'map' }] });

  if(user.role==='OIC_ADMIN') sections.push({label:'Administration',items:[{path:'/admin/users',label:'Utilisateurs',icon:'users'},{path:'/admin/roles',label:'Rôles & accès',icon:'shield'},{path:'/admin/settings',label:'Paramètres',icon:'layers'},{path:'/admin/audit',label:'Journal',icon:'file'}]});
  lotD1NavSections(user, sections); // Lot d1 : comptes et acteurs
  addLotD2Nav(sections, user.role); // Lot d2
  // Lot d4 : incidents, remontées du terrain, équipements, échanges partenaires
  const lotD4Menu = {
    PARTNER_ADMIN: { label: 'Assistance', items: [{ path: '/incidents', label: 'Incidents', icon: 'alertTriangle' }, { path: '/echanges', label: 'Échanges avec l’OIC', icon: 'messageSquare' }] },
    PARTNER_EDITOR: { label: 'Assistance', items: [{ path: '/incidents', label: 'Incidents', icon: 'alertTriangle' }] },
    TRANSPORTEUR: { label: 'Assistance', items: [{ path: '/incidents', label: 'Incidents', icon: 'alertTriangle' }] },
    ANTENNA_AGENT: { label: 'Terrain', items: [{ path: '/incidents', label: 'Incidents', icon: 'alertTriangle' }, { path: '/remontees', label: 'Remontées du terrain', icon: 'megaphone' }, { path: '/equipements', label: 'Équipements', icon: 'monitor' }] },
    OIC_ADMIN: { label: 'Exploitation', items: [{ path: '/incidents', label: 'Incidents', icon: 'alertTriangle' }, { path: '/lenteurs', label: 'Suivi des lenteurs', icon: 'gauge' }, { path: '/remontees', label: 'Remontées du terrain', icon: 'megaphone' }, { path: '/equipements', label: 'Équipements', icon: 'monitor' }, { path: '/echanges', label: 'Échanges partenaires', icon: 'messageSquare' }] },
  }[user.role];
  if (lotD4Menu) sections.push(lotD4Menu);
  // Lot d5 : pilotage de la Direction générale
  if (user.role === 'DIRECTION') sections[0].items = sections[0].items.filter(item => !['/planning', '/actions'].includes(item.path)); // aucun DUT à éditer ni à traiter
  if (user.role === 'OIC_ADMIN') sections.push({ label: 'Pilotage de la Direction', items: [{ path: '/direction/tableau-de-bord', label: 'Synthèse de la Direction', icon: 'dashboard' }, { path: '/direction/antennes', label: 'Suivi des antennes', icon: 'trendingUp' }, { path: '/direction/objectifs', label: 'Contrats d’objectifs', icon: 'target' }, { path: '/direction/actions', label: 'Actions correctives', icon: 'clipboardList' }, { path: '/direction/indicateurs', label: 'Indicateurs', icon: 'barChart' }, { path: '/direction/agents', label: 'Agents', icon: 'users' }, { path: '/direction/documents', label: 'Documents', icon: 'file' }, { path: '/direction/reunions', label: 'Réunions et décisions', icon: 'calendar' }, { path: '/direction/contrats', label: 'Contrats et conventions', icon: 'handshake' }] });
  if (user.role === 'ANTENNA_AGENT') sections.push({ label: 'Objectifs', items: [{ path: '/antenna/objectifs', label: 'Objectifs de l’antenne', icon: 'target' }, { path: '/antenna/actions', label: 'Actions correctives', icon: 'clipboardList' }] });
  // Fin lot d5
  // Intégration des lots : consultation nationale de la Direction (lecture seule), puis « Découvrir » et
  // « Mon compte » toujours en fin de menu, quel que soit l'ordre d'ajout des lots.
  if (user.role === 'DIRECTION') sections.push(
    { label: 'Exploitation', items: [{ path: '/incidents', label: 'Incidents', icon: 'alertTriangle' }, { path: '/lenteurs', label: 'Suivi des lenteurs', icon: 'gauge' }, { path: '/remontees', label: 'Remontées du terrain', icon: 'megaphone' }, { path: '/equipements', label: 'Équipements', icon: 'monitor' }] },
    { label: 'Recettes', items: [{ path: '/caisse/ventes', label: 'Ventes de références', icon: 'receipt' }, { path: '/rapprochement', label: 'Rapprochement', icon: 'scale' }] },
  );
  for (const label of ['Découvrir', 'Mon compte']) { const i = sections.findIndex((x) => x.label === label); if (i >= 0) sections.push(...sections.splice(i, 1)); }
  const expandedSections = readExpandedSections();
  sections.forEach(section => { section.meta = groupMeta(section.label); section.active = section.items.some(item => item.path && isActive(item.path, currentPath)); });
  const activeSection = sections.find(section => section.active);
  const activeItem = activeSection?.items.find(item => item.path && isActive(item.path, currentPath));
  const homePath = sections.flatMap(section => section.items).find(item => item.path)?.path || '/';
  const roleLabel = ROLE_LABELS[user.role] || user.role;
  document.title=settings().platformName;
  root.innerHTML = `
    <div class="app-shell">
      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
      <aside class="sidebar" id="sidebar">
        <nav class="app-rail" aria-label="Groupes du menu">
          <a class="rail-logo" href="#${homePath}" aria-label="${escapeHtml(settings().platformName)} — accueil" title="${escapeHtml(settings().platformName)}">${groupArt('documents', 'rail-art', 26)}</a>
          ${sections.map(section => {
            const target = section.items.find(item => item.path);
            return target ? `<a class="rail-link ${section.active ? 'active' : ''}" href="#${target.path}" aria-label="${escapeHtml(section.label)}" title="${escapeHtml(section.label)}"${section.active ? ' aria-current="true"' : ''}>${section.meta.art ? groupArt(section.meta.art, 'rail-art', 26) : icon(section.meta.iconName, { size: 20 })}</a>` : '';
          }).join('')}
        </nav>
        <div class="sidebar-brand">
          <img src="assets/images/oic-officiel.jpeg" alt="OIC — Office Ivoirien des Chargeurs" width="80" height="50" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
          <div class="brand-fallback" style="display:none">OIC</div>
          <div class="sidebar-brand-text">
            <strong>${escapeHtml(settings().platformName)}</strong>
            <span>Office Ivoirien des Chargeurs</span>
          </div>
          <span class="brand-tag">${escapeHtml(roleLabel)}</span>
        </div>
        <nav class="sidebar-nav">
          ${sections.map((section, index) => {
            const collapsed = !section.active && !expandedSections.includes(section.label);
            return `
            <div class="sidebar-section ${collapsed ? 'is-collapsed' : ''}">
              <button type="button" class="sidebar-section-label" data-section="${escapeHtml(section.label)}" aria-expanded="${String(!collapsed)}" aria-controls="nav-section-${index}">
                ${section.meta.art ? groupArt(section.meta.art, 'group-art', 28) : `<span class="group-icon tone-${section.meta.tone}" aria-hidden="true">${icon(section.meta.iconName, { size: 16 })}</span>`}
                <span class="group-name">${escapeHtml(section.label)}</span>
                <span class="group-toggle" aria-hidden="true">${icon('plus', { size: 14, cls: 'when-collapsed' })}${icon('minus', { size: 14, cls: 'when-expanded' })}</span>
              </button>
              <div class="sidebar-section-items" id="nav-section-${index}">
              ${section.items.map((item) => (
                item.action
                  ? `<a class="nav-link" href="#" data-nav-action="${item.action}">${itemIcon(item.icon)}<span>${item.label}</span></a>`
                  : `<a class="nav-link ${isActive(item.path, currentPath) ? 'active' : ''}" href="#${item.path}"${isActive(item.path, currentPath) ? ' aria-current="page"' : ''}>${itemIcon(item.icon)}<span>${item.label}</span></a>`
              )).join('')}
              </div>
            </div>
          `;
          }).join('')}
        </nav>
        <aside class="sidebar-note" aria-label="À retenir">${icon('lightbulb', { size: 16 })}<strong>À retenir</strong><p>${escapeHtml(SIDEBAR_TIPS[user.role] || DEFAULT_SIDEBAR_TIP)}</p></aside>
        <div class="sidebar-footer">
          <span class="avatar-round">${initials(user.name)}</span>
          <div class="sidebar-user">
            <strong>${escapeHtml(user.name)}</strong>
            <span>${escapeHtml(roleLabel)}</span>
          </div>
          <button type="button" class="icon-btn-ghost" id="btn-logout" aria-label="Se déconnecter" title="Se déconnecter">
            ${icon('logout', { size: 17 })}
          </button>
        </div>
      </aside>
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="icon-btn-ghost" id="btn-menu" aria-label="Ouvrir le menu" style="display:none">${icon('menu', { size: 20 })}</button>
          <div class="header-search">${icon('search',{size:17})}<input id="global-search" type="search" aria-label="Rechercher un DUT, un véhicule ou un trajet" placeholder="Rechercher un DUT…" autocomplete="off"><kbd>/</kbd><div class="search-results" id="search-results" role="region" aria-live="polite" aria-label="Résultats de recherche"></div></div>
          <nav class="breadcrumb" id="breadcrumb" aria-label="Fil d’Ariane"></nav>
        </div>
        <div class="topbar-right">
          <button type="button" class="icon-btn-ghost" id="theme-toggle" aria-label="Changer le thème" title="Thème clair / sombre">${icon('sun',{size:21})}</button>
          <div style="position:relative"><button type="button" class="icon-btn-ghost" id="priority-toggle" aria-label="Voir les priorités" aria-expanded="false" title="Priorités">${icon('bell',{size:21})}</button><div id="priority-results" class="search-results" style="left:auto;right:0" hidden></div></div>
          <div class="topbar-profile"><div><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(roleLabel)}</small></div><span class="avatar-round">${initials(user.name)}</span></div>
        </div>
      </header>
      <main class="main-content" id="main-content"></main>
      <footer class="app-footer">
        <span>${escapeHtml(settings().platformName)} — Proof of Concept de démonstration · v1.0</span>
        <span>${settings().supportEmail ? `Assistance : ${escapeHtml(settings().supportEmail)} · ` : ''}© ${new Date().getFullYear()} Office Ivoirien des Chargeurs</span>
      </footer>
    </div>
  `;

  renderBreadcrumb(breadcrumbItems);
  const themeButton = root.querySelector('#theme-toggle');
  const paintTheme = () => { themeButton.innerHTML = icon(document.documentElement.dataset.theme === 'dark' ? 'moon' : 'sun', {size:21}); themeButton.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'); };
  paintTheme();
  themeButton.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme; writeObject('dut_theme', theme); paintTheme();
  });
  const search = root.querySelector('#global-search');
  const results = root.querySelector('#search-results');
  search.addEventListener('input', () => {
    results.hidden = false;
    if (!search.value.trim()) { results.innerHTML = ''; return; }
    const matches = searchDocuments(user, search.value);
    results.innerHTML = matches.map(d => `<a href="${documentUrl(user,d)}"><strong>${escapeHtml(d.dutNumber || 'Dossier · ' + (d.general?.immatriculation || 'Sans véhicule'))}</strong><small>${escapeHtml(d.general?.transporterName || 'À compléter')} · ${escapeHtml(d.trajet?.dechargement?.ville || 'Destination à compléter')}</small></a>`).join('') || '<p>Aucun dossier ne correspond à votre recherche.</p>';
  });
  root.addEventListener('keydown', event => {
    if (event.key === '/' && !event.target.matches('input,textarea,select,[contenteditable]')) { event.preventDefault(); search.focus(); }
    if (event.key === 'Escape') { results.hidden = true; root.querySelector('#priority-results').hidden = true; root.querySelector('#priority-toggle').setAttribute('aria-expanded','false'); }
  }, { signal: shellEvents.signal });
  root.querySelector('#priority-toggle').addEventListener('click', () => {
    const box = root.querySelector('#priority-results'); box.hidden = !box.hidden;
    root.querySelector('#priority-toggle').setAttribute('aria-expanded',String(!box.hidden));
    box.innerHTML = '<p><strong>Dossiers à traiter</strong></p>' + (computeInsights(visibleDuts(user)).priority.slice(0,5).map(d=>`<a href="${documentUrl(user,d)}">${escapeHtml(d.dutNumber || d.general?.transporterName || 'Brouillon')}<small>${escapeHtml(d.general?.immatriculation || 'Véhicule à renseigner')} · ${d.waitingDays} j depuis la création / soumission</small></a>`).join('') || '<p>Aucune priorité en cours.</p>');
  });
  root.addEventListener('click', event => {
    if (!event.target.closest('.header-search')) results.hidden = true;
    if (!event.target.closest('#priority-toggle, #priority-results')) { root.querySelector('#priority-results').hidden = true; root.querySelector('#priority-toggle').setAttribute('aria-expanded','false'); }
  }, { signal: shellEvents.signal });

  root.querySelector('[data-nav-action="new-dut"]')?.addEventListener('click', (e) => {
    e.preventDefault();
    const dut = createDraft(user);
    sessionStorage.setItem('dut_wizard_draft_id', dut.id);
    navigate('/dut/new/1');
  });

  root.querySelectorAll('.sidebar-section-label[data-section]').forEach(button => {
    button.addEventListener('click', () => {
      const section = button.closest('.sidebar-section');
      const collapsed = section.classList.toggle('is-collapsed');
      button.setAttribute('aria-expanded', String(!collapsed));
      const label = button.dataset.section;
      const next = readExpandedSections().filter(name => name !== label);
      if (!collapsed) next.push(label);
      try { writeObject(EXPANDED_SECTIONS_KEY, next); } catch { /* préférence d'affichage seulement : on garde l'état à l'écran */ }
    });
  });

  root.querySelector('#btn-logout').addEventListener('click', () => {
    logout();
    navigate('/login');
  });
  const sidebar = root.querySelector('#sidebar');
  const backdrop = root.querySelector('#sidebar-backdrop');
  const menuBtn = root.querySelector('#btn-menu');
  const toggleSidebar = (open) => {
    sidebar.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.setAttribute('aria-expanded', String(window.matchMedia('(min-width: 961px)').matches));
  menuBtn.addEventListener('click', () => {
    if (window.matchMedia('(min-width: 961px)').matches) { const collapsed = root.querySelector('.app-shell').classList.toggle('nav-collapsed'); menuBtn.setAttribute('aria-expanded', String(!collapsed)); }
    else toggleSidebar(!sidebar.classList.contains('open'));
  });
  backdrop.addEventListener('click', () => toggleSidebar(false));
  if (window.matchMedia('(max-width: 960px)').matches) menuBtn.style.display = 'flex';

  const main = root.querySelector('#main-content');
  watchPageHeading(main, {
    iconName: activeItem && hasIcon(activeItem.icon) ? activeItem.icon : (activeSection?.meta.iconName || 'file'),
    tone: activeSection?.meta.tone || 'blue',
    art: activeSection?.meta.art || '',
    overline: breadcrumbItems.slice(0, -1).join(' · ') || activeSection?.label || '',
  });
  return main;
}

export function renderBreadcrumb(items) {
  const el = document.getElementById('breadcrumb');
  if (!el) return;
  el.innerHTML = items.map((label, i) => {
    const isLast = i === items.length - 1;
    return `${i > 0 ? `<span class="crumb-sep">${icon('chevronRight', { size: 13 })}</span>` : ''}<span class="${isLast ? 'crumb-current' : ''}">${escapeHtml(label)}</span>`;
  }).join('');
}

export function renderLoginShell() {
  shellEvents?.abort();
  appRoot().innerHTML = `
    <div class="auth-page auth-blue">
      <section class="auth-visual" aria-label="Document Unique de Transport">
        <div class="auth-wordmark"><img src="assets/images/oic-officiel.jpeg" alt="Office Ivoirien des Chargeurs"><span>DOCUMENT UNIQUE DE TRANSPORT</span></div>
        <div class="auth-visual-heading"><span class="overline">Le transport en toute confiance</span><h1>Votre DUT, simplifié.<br>Vos transports, sécurisés.</h1><p>Créez, suivez et vérifiez vos documents de transport<br>dans un espace unique.</p></div>
        <img class="auth-illustration" src="assets/images/dut-transport-illustration.png" alt="Camion de marchandises, document de transport vérifié et itinéraire de livraison">
        <div class="auth-assurance"><span>${icon('file',{size:18})} Un document unique</span><span>${icon('shield',{size:18})} Une traçabilité complète</span><span>${icon('truck',{size:18})} Un transport suivi</span></div>
      </section>
      <div class="auth-form-panel"><div class="auth-card" id="auth-card"></div><p class="auth-copyright">© ${new Date().getFullYear()} Office Ivoirien des Chargeurs</p></div>
    </div>
  `;
  return document.getElementById('auth-card');
}

export function renderControlShell(user) {
  shellEvents?.abort();
  appRoot().innerHTML = `
    <div class="control-page">
      <div class="control-topbar">
        <div class="row" style="gap:8px">
          <img class="control-brand-logo" src="assets/images/oic-officiel.jpeg" alt="OIC">
          <strong>DUT Contrôle OIC</strong>
        </div>
        <button type="button" class="icon-btn-ghost" id="btn-logout-control" aria-label="Se déconnecter" style="color:rgba(255,255,255,.7)">${icon('logout', { size: 18 })}</button>
      </div>
      <div class="flag-strip"></div>
      <div class="control-body" id="control-body"></div>
    </div>
  `;
  document.getElementById('btn-logout-control').addEventListener('click', () => {
    logout();
    navigate('/login');
  });
  return document.getElementById('control-body');
}
