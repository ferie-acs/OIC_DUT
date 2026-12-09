import { syncAntennaDirectory } from './services/antenna-directory.service.js';
import * as adminView from './views/admin.view.js?v=settings2';
import * as planningView from './views/planning.view.js?v=finder4';
import * as actionCenterView from './views/action-center.view.js?v=shell-b2f';
import { decorateKpis } from './views/kpi-trends.view.js';
import { registerRoute, startRouter, getCurrentPath, setNotFoundHandler, navigate } from './core/router.js';
import { mountInsights } from './views/insights.view.js?v=corridors';
import { icon } from './core/icons.js';
import { getCurrentUser } from './core/auth.js';
import { renderAppShell, renderLoginShell, renderControlShell } from './core/layout.js?v=shell-b2f-5';
import { isSeeded, seedDemoData, ensureSignedDemoData, refreshExpiredDemoSignatures } from './seed.js';
import { registerServiceWorker, mountInstallButton } from './core/pwa.js';
import { watchCards } from './core/card-icons.js';
import './core/searchable-select.js'; // Lot d0 : recherche intégrée à toutes les listes de choix (observateur global)
import './core/date-field.js'; // Lot 4 : dates et heures affichées en français (jj/mm/aaaa), valeur native ISO inchangée
import './core/responsive.js'; // Responsivité : tableaux en fiches, onglet actif visible, grilles sans case vide (sous 1280 px)

import * as loginView from './views/login.view.js?v=oic-blue';
import * as partnerDashboardView from './views/partner-dashboard.view.js?v=shell-b2f';
import * as operationsView from './views/operations.view.js';
import * as referentialsView from './views/referentials.view.js';
import * as antennasMapView from './views/antennas-map.view.js?v=fiche';
import * as dutFormView from './views/dut-form.view.js?v=dut-v3';
import * as dutListView from './views/dut-list.view.js?v=b2f';
import * as dutDetailView from './views/dut-detail.view.js?v=dut-v7';
import * as antennaDashboardView from './views/antenna-dashboard.view.js';
import * as antennaReviewView from './views/antenna-review.view.js?v=dut-v2';
import * as controlView from './views/control.view.js?v=charte';
import * as oicDashboardView from './views/oic-dashboard.view.js?v=charts';
import * as transporteurDashboardView from './views/transporteur-dashboard.view.js?v=ta3';
import * as decouvrirView from './views/decouvrir.view.js';
import * as supervisionView from './views/supervision.view.js';
import * as statisticsView from './views/statistics.view.js';
// Lot d2 : antennes, sites, plages, caisse et rapprochement
import { seedLotD2 } from './seed-lot-d2.js';
import * as antennasAdminView from './views/antennas-admin.view.js';
import * as sitesView from './views/sites.view.js';
import * as rangesView from './views/ranges.view.js';
import * as paymentsView from './views/payments.view.js';
import * as salesReportView from './views/sales-report.view.js';
import * as reconciliationView from './views/reconciliation.view.js';
// Fin lot d2
// Lot d3 : cycle de vie du DUT et contrôle
import * as antennaCounterView from './views/antenna-counter.view.js';
import * as antennaArchivesView from './views/antenna-archives.view.js';
import * as transporterReferencesView from './views/transporter-references.view.js';
import * as controlDriverView from './views/control-driver.view.js';
import { seedLotD3 } from './seed-lot-d3.js';

// Une démo ensemencée avant ce lot est régénérée (données locales uniquement).
if (!isSeeded()) {
  Object.keys(localStorage).filter((k) => k.startsWith('dut_')).forEach((k) => localStorage.removeItem(k));
  seedDemoData();
}
seedLotD3();
// Sans Web Crypto (page servie hors contexte sécurisé), l'application démarre quand même :
// le contrôle affichera « signature non vérifiable » et la validation refusera de signer.
try {
  await ensureSignedDemoData();
  await refreshExpiredDemoSignatures();
} catch (err) {
  console.error('Signature de démonstration indisponible :', err);
}
syncAntennaDirectory();
seedLotD2();
await import('./seed-lot-d4.js').then((m) => m.seedLotD4()); // Lot d4 : données de démonstration (idempotent)
(await import('./seed-lot-d5.js')).installLotD5Seed(); // Lot d5 : pilotage de la Direction générale
await (await import('./seed-graphiques-direction.js')).seedGraphiquesDirection(); // Graphiques de la Direction générale : historique de démonstration (idempotent)

function withShell(view, breadcrumb) {
  return (params) => {
    const user = getCurrentUser();
    const crumbs = typeof breadcrumb === 'function' ? breadcrumb(params) : breadcrumb;
    const main = renderAppShell(user, getCurrentPath(), crumbs);
    view.render(main, params);
    if (getCurrentPath().endsWith('/dashboard')) { decorateKpis(main, user); mountInsights(main); actionCenterView.mountActionSummary(main, user); }
  };
}

registerRoute('/login', () => {
  const el = renderLoginShell();
  loginView.render(el);
}, { public: true });

for (const section of ['users','roles','settings','audit']) registerRoute('/admin/'+section, withShell({render:root=>adminView.render(root,{section})}, ['OIC','Administration']), {permission:'admin.manage'});

// Aucune permission : l'explication du DUT est accessible à tous les rôles connectés.
registerRoute('/decouvrir', withShell(decouvrirView, ['Découvrir', 'Comment fonctionne le DUT']));

registerRoute('/planning', withShell(planningView, ['Pilotage', 'Planning des trajets']), { permission: 'dut.view' });
registerRoute('/actions', withShell(actionCenterView, ['Pilotage', 'Centre d’actions']), { permission: 'dut.view' });
registerRoute('/oic/operations', withShell(operationsView, ['OIC', 'Demandes de plages']), { permission: 'dashboard.oic' });

registerRoute('/partner/dashboard', withShell(partnerDashboardView, ['Partenaire', 'Tableau de bord']), { permission: 'dashboard.partner' });
registerRoute('/partner/dut', withShell(dutListView, ['Partenaire', 'Mes DUT']), { permission: 'dut.view' });
registerRoute('/partner/operations', withShell(operationsView, ['Partenaire', 'Opérations & plages']), { permission: 'operations.view' });
registerRoute('/partner/referentials', withShell(referentialsView, ['Partenaire', 'Référentiels']), { permission: 'referentials.manage' });
registerRoute('/oic/antennas', withShell(antennasMapView, ['OIC', 'Carte des antennes']), { permission: 'dashboard.oic' });
registerRoute('/oic/antennas/:id', withShell({ render: (root, p) => supervisionView.render(root, { actor: 'antennes', id: p.id }) }, ['OIC', 'Antennes', 'Fiche']), { permission: 'dashboard.oic' });
registerRoute('/oic/statistiques', withShell(statisticsView, ['OIC', 'Statistiques']), { permission: 'dashboard.oic' });
registerRoute('/oic/statistiques/:tab', withShell(statisticsView, ['OIC', 'Statistiques']), { permission: 'dashboard.oic' });
registerRoute('/oic/comparateur', () => navigate('/oic/supervision/antennes'), { permission: 'dashboard.oic' });
registerRoute('/oic/supervision', withShell(supervisionView, ['OIC', 'Supervision']), { permission: 'dashboard.oic' });
registerRoute('/oic/supervision/:actor', withShell(supervisionView, ['OIC', 'Supervision']), { permission: 'dashboard.oic' });
registerRoute('/oic/supervision/:actor/:id', withShell(supervisionView, ['OIC', 'Supervision', 'Fiche']), { permission: 'dashboard.oic' });
registerRoute('/partner/antennas', withShell(antennasMapView, ['Partenaire', 'Carte des antennes']), { permission: 'antennas.view' });

registerRoute('/dut/new/:step', withShell(dutFormView, ['Partenaire', 'Nouveau DUT']), { permission: 'dut.create' });
registerRoute('/dut/:id/:section', withShell(dutDetailView, ['DUT', 'Suivi du dossier']), { permission: 'dut.view' });
registerRoute('/dut/:id', withShell(dutDetailView, ['DUT', 'Détail']), { permission: 'dut.view' });

registerRoute('/antenna/dashboard', withShell(antennaDashboardView, ['Antenne', 'Tableau de bord']), { permission: 'dashboard.antenna' });
registerRoute('/antenna/dut/:id', withShell(antennaReviewView, ['Antenne', 'Revue DUT']), { permission: 'dashboard.antenna' });

registerRoute('/oic/dashboard', withShell(oicDashboardView, ['OIC', 'Dashboard national']), { permission: 'dashboard.oic' });

registerRoute('/transporteur/dashboard', withShell(transporteurDashboardView, ['Transporteur', 'Tableau de bord']), { permission: 'dashboard.transporteur' });

// Lot d2 : antennes, sites, plages de numéros, caisse et rapprochement
registerRoute('/oic/reseau/antennes', withShell(antennasAdminView, ['OIC', 'Réseau', 'Gestion des antennes']), { permission: 'antennas.manage' });
registerRoute('/oic/reseau/antennes/nouvelle', withShell({ render: (root) => antennasAdminView.render(root, { id: 'nouvelle' }) }, ['OIC', 'Réseau', 'Nouvelle antenne']), { permission: 'antennas.manage' });
registerRoute('/oic/reseau/antennes/:id', withShell(antennasAdminView, ['OIC', 'Réseau', 'Fiche antenne']), { permission: 'antennas.manage' });
registerRoute('/reseau/sites', withShell(sitesView, ['Réseau', 'Sites']), { permission: 'sites.view' });
registerRoute('/oic/plages', withShell(rangesView, ['OIC', 'Stock et transferts']), { permission: 'ranges.validate' });
registerRoute('/oic/plages/:tab', withShell(rangesView, ['OIC', 'Stock et transferts']), { permission: 'ranges.validate' });
registerRoute('/antenna/stock', withShell(rangesView, ['Antenne', 'Stock de numéros']), { permission: 'ranges.stock' });
registerRoute('/caisse/paiements', withShell(paymentsView, ['Caisse', 'Encaissements']), { permission: 'payments.desk' });
registerRoute('/caisse/ventes', withShell(salesReportView, ['Caisse', 'Ventes de références']), { permission: 'sales.report' });
registerRoute('/rapprochement', withShell(reconciliationView, ['Contrôle', 'Rapprochement']), { permission: 'reconciliation.view' });
// Fin lot d2

// Lot d5 : pilotage de la Direction générale
const d5View = async (name) => import(`./views/${name}.view.js`);
const d5 = (name, section) => ({ render: async (root, p) => (await d5View(name)).render(root, { ...p, section }) });
registerRoute('/direction/antennes', withShell(d5('direction-antennas'), ['Direction générale', 'Suivi des antennes']), { permission: 'pilotage.view' });
registerRoute('/direction/statistiques', withShell(statisticsView, ['Direction générale', 'Statistiques']), { permission: 'pilotage.view' });
registerRoute('/direction/statistiques/:tab', withShell(statisticsView, ['Direction générale', 'Statistiques']), { permission: 'pilotage.view' });
registerRoute('/direction/objectifs', withShell(d5('objectives'), ['Direction générale', 'Contrats d’objectifs']), { permission: 'pilotage.view' });
registerRoute('/direction/objectifs/:id', withShell(d5('objectives'), ['Direction générale', 'Contrats d’objectifs', 'Contrat']), { permission: 'pilotage.view' });
registerRoute('/direction/actions', withShell(d5('objectives', 'actions'), ['Direction générale', 'Actions correctives']), { permission: 'pilotage.view' });
registerRoute('/direction/indicateurs', withShell(d5('objectives', 'indicators'), ['Direction générale', 'Indicateurs']), { permission: 'pilotage.view' });
registerRoute('/direction/agents', withShell(d5('agents'), ['Direction générale', 'Agents']), { permission: 'pilotage.view' });
registerRoute('/direction/agents/:id', withShell(d5('agents'), ['Direction générale', 'Agents', 'Fiche']), { permission: 'pilotage.view' });
registerRoute('/direction/documents', withShell(d5('direction-documents'), ['Direction générale', 'Documents']), { permission: 'documents.view' });
registerRoute('/direction/documents/:id', withShell(d5('direction-documents'), ['Direction générale', 'Documents', 'Document']), { permission: 'documents.view' });
registerRoute('/direction/reunions', withShell(d5('meetings'), ['Direction générale', 'Réunions et décisions']), { permission: 'pilotage.view' });
registerRoute('/direction/reunions/:id', withShell(d5('meetings'), ['Direction générale', 'Réunions', 'Réunion']), { permission: 'pilotage.view' });
registerRoute('/direction/contrats', withShell(d5('legal-contracts'), ['Direction générale', 'Contrats et conventions']), { permission: 'legal.view' });
registerRoute('/direction/contrats/:id', withShell(d5('legal-contracts'), ['Direction générale', 'Contrats', 'Contrat']), { permission: 'legal.view' });
registerRoute('/antenna/objectifs', withShell(d5('objectives'), ['Antenne', 'Objectifs']), { permission: 'objectives.results' });
registerRoute('/antenna/objectifs/:id', withShell(d5('objectives'), ['Antenne', 'Objectifs', 'Contrat']), { permission: 'objectives.results' });
registerRoute('/antenna/actions', withShell(d5('objectives', 'actions'), ['Antenne', 'Actions correctives']), { permission: 'actions.follow' });
// Fin lot d5

// Intégration des lots : tableau de bord de synthèse de la Direction générale (page d'accueil du rôle DIRECTION)
registerRoute('/direction/tableau-de-bord', withShell(d5('direction-dashboard'), ['Direction générale', 'Tableau de bord']), { permission: 'pilotage.view' });

registerRoute('/control', (params) => {
  const el = renderControlShell(getCurrentUser());
  controlView.render(el, params);
}, { permission: 'control.scan' });
registerRoute('/control/result/:token', (params) => {
  const el = renderControlShell(getCurrentUser());
  controlView.render(el, params);
}, { permission: 'control.scan' });

// Lot d1 : comptes et acteurs (données de démonstration idempotentes, puis routes)
await (await import('./seed-lot-d1.js')).seedLotD1(); (await import('./routes-lot-d1.js')).registerLotD1Routes({ registerRoute, withShell, renderLoginShell });

// Lot d3 : cycle de vie du DUT et contrôle
registerRoute('/antenna/guichet', withShell(antennaCounterView, ['Antenne', 'Saisie au guichet']), { permission: 'dut.counter' });
registerRoute('/antenna/archives', withShell(antennaArchivesView, ['Antenne', 'Contrôle et archives']), { permission: 'dut.archive' });
registerRoute('/oic/archives', withShell(antennaArchivesView, ['OIC', 'Archives des antennes']), { permission: 'archives.view' });
registerRoute('/transporteur/references', withShell(transporterReferencesView, ['Transporteur', 'Mes références']), { permission: 'references.view' });
registerRoute('/control/conducteur', () => controlDriverView.renderSearch(renderControlShell(getCurrentUser())), { permission: 'control.driver_search' });
registerRoute('/control/historique', () => controlDriverView.renderHistory(renderControlShell(getCurrentUser())), { permission: 'control.history' });

// Lot d4 : incidents, remontées du terrain, équipements, échanges partenaires
import * as incidentsView from './views/incidents.view.js';
import * as fieldReportsView from './views/field-reports.view.js';
import * as equipmentView from './views/equipment.view.js';
import * as partnerExchangesView from './views/partner-exchanges.view.js';
registerRoute('/incidents', withShell(incidentsView, ['Assistance', 'Incidents']), { permission: ['incidents.declare', 'incidents.read'] });
registerRoute('/lenteurs', withShell({ render: (root) => incidentsView.renderPerformance(root) }, ['Exploitation', 'Suivi des lenteurs']), { permission: ['incidents.manage', 'incidents.read'] });
registerRoute('/incidents/:id', withShell(incidentsView, ['Assistance', 'Incidents', 'Fiche']), { permission: ['incidents.declare', 'incidents.read'] });
registerRoute('/remontees', withShell(fieldReportsView, ['Terrain', 'Remontées du terrain']), { permission: 'fieldreports.view' });
registerRoute('/remontees/:id', withShell(fieldReportsView, ['Terrain', 'Remontées du terrain', 'Fiche']), { permission: 'fieldreports.view' });
registerRoute('/equipements', withShell(equipmentView, ['Terrain', 'Équipements et mobilité']), { permission: 'equipment.view' });
registerRoute('/equipements/:id', withShell(equipmentView, ['Terrain', 'Équipements et mobilité', 'Fiche']), { permission: 'equipment.view' });
registerRoute('/echanges', withShell(partnerExchangesView, ['Partenaires', 'Échanges']), { permission: 'exchanges.view' });
registerRoute('/echanges/:id', withShell(partnerExchangesView, ['Partenaires', 'Échanges', 'Fil']), { permission: 'exchanges.view' });

setNotFoundHandler(({ reason }) => {
  const user = getCurrentUser();
  const title = reason === 'forbidden' ? 'Accès refusé' : 'Page introuvable';
  const text = reason === 'forbidden'
    ? 'Votre rôle ne dispose pas des permissions nécessaires pour accéder à cette page.'
    : 'Cette page n’existe pas ou son lien est incorrect.';
  const main = user ? renderAppShell(user, getCurrentPath(), ['Erreur']) : renderLoginShell();
  main.innerHTML = `
    <div class="empty-state" style="min-height:50vh">
      ${icon('alertTriangle', { size: 44 })}
      <h3>${title}</h3>
      <p>${text}</p>
      <button type="button" class="btn btn-primary" id="btn-back-home">Retour</button>
    </div>
  `;
  const homeByRole = {
    PARTNER_ADMIN: '/partner/dashboard', PARTNER_EDITOR: '/partner/dashboard', ANTENNA_AGENT: '/antenna/dashboard',
    OIC_ADMIN: '/oic/dashboard', CONTROLLER: '/control', TRANSPORTEUR: '/transporteur/dashboard',
    CASHIER: '/caisse/paiements', // Lot d2
    // Lot d5 : pilotage de la Direction générale
    DIRECTION: '/direction/tableau-de-bord', // Intégration : tableau de bord de synthèse
  };
  main.querySelector('#btn-back-home').addEventListener('click', () => navigate(user ? (homeByRole[user.role] || '/login') : '/login'));
});

startRouter();
// Chaque carte reçoit en fond sa propre icône, en grand et grisée.
watchCards(document.getElementById('app') || document.body);

// Application installable et utilisable hors ligne (coquille en cache ; les données restent locales).
mountInstallButton();
registerServiceWorker();
