import { lineChartSvg } from '../core/charts.js';
import { plural } from '../core/utils.js';
import { visibleDuts, computeInsights, periodTrend } from '../services/insights.service.js';
import { icon } from '../core/icons.js';
import { can } from '../core/permissions.js';

const TREND_DAYS = 30;
const percent = value => `${value > 0 ? '+' : ''}${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}\u00a0%`;

/** Badge de variation : uniquement des créations réellement enregistrées, jamais de pourcentage inventé. */
function trendBadge({ current, previous, change }) {
  const badge = document.createElement('span');
  const tone = change === null ? (current > 0 ? 'positive' : 'neutral') : change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral';
  const symbol = tone === 'positive' ? 'arrowUpRight' : tone === 'negative' ? 'arrowDownRight' : 'activity';
  const text = change === null ? (current > 0 ? 'Nouveau' : '—') : percent(change);
  badge.className = `kpi-change ${tone}`;
  badge.innerHTML = `${icon(symbol, { size: 12 })}<span></span>`;
  badge.querySelector('span').textContent = text;
  badge.title = `${current} ${plural(current, 'création', 'créations')} sur les ${TREND_DAYS} derniers jours, ${previous} sur les ${TREND_DAYS} jours précédents`;
  return badge;
}

export function decorateKpis(container, user) {
  const duts = visibleDuts(user);
  const all = computeInsights(duts,0).months;
  const listHref = ['PARTNER_ADMIN', 'PARTNER_EDITOR'].includes(user.role) ? '#/partner/dut' : can(user, 'dut.view') ? '#/actions' : '';
  container.querySelectorAll('.kpi-card').forEach(card => {
    const label = card.querySelector('.kpi-label').textContent.trim().toLowerCase();
    const status = label.includes('validés') || label.includes('validées') ? ['VALIDE'] : label.includes('rejet') ? ['REJETE'] : label.includes('suspend') ? ['SUSPENDU'] : label.includes('retir') ? ['RETIRE'] : label.includes('édition') ? ['EN_EDITION'] : label.includes('à traiter') ? ['EN_EDITION','TERMINE','REJETE'] : label.includes('à valider') || label === 'en attente' ? ['TERMINE'] : null;
    const isDocuments = /document|dossier|dut|créés/.test(label) && !/numéro|contrôl/.test(label);
    const inState = status ? duts.filter(d=>status.includes(d.status)) : duts;
    const monthly = status ? computeInsights(inState,0).months : all;
    // Chaque carte garde sa propre icône et sa propre couleur d'accent (pastille, courbe, pied).
    const tone = card.querySelector('.kpi-icon')?.style.color;
    if (tone) card.style.setProperty('--kpi-tone', tone);
    card.classList.add('kpi-trend-card');
    const value = card.querySelector('.kpi-value');
    const row = document.createElement('div');row.className='kpi-number-row';value.before(row);row.append(value);
    // Variation calculée sur les créations réelles : 30 derniers jours contre les 30 précédents.
    // La variation n'apparaît que si le chiffre de la carte est exactement ce nombre de DUT : une carte de
    // tonnage, de contrôles, de numéros ou « du jour » n'a donc ni pourcentage ni courbe qui ne seraient pas les siens.
    // Le compteur animé part de zéro : la valeur cible (data-countup) fait foi. Selon le tableau de bord,
    // les DUT témoins (canary) sont comptés ou non : on retient le périmètre qui redonne le chiffre affiché.
    const shown = (value.dataset.countup ?? value.textContent).replace(/[\s\u00a0\u202f]/g, '');
    const scoped = [inState, inState.filter(d => !d.canary)].find(list => /^\d+$/.test(shown) && Number(shown) === list.length);
    const tracked = (Boolean(status) || isDocuments) && Boolean(scoped);
    // Pas de série propre à ce chiffre : ni variation, ni courbe, ni pied (la courbe des créations de DUT
    // ne serait pas la sienne).
    if (!tracked) { card.classList.add('kpi-no-trend'); return; }
    row.append(trendBadge(periodTrend(scoped, TREND_DAYS)));
    const caption = status ? 'Créations par état actuel · 6 mois' : 'Créations de DUT · 6 mois';
    const chart=document.createElement('div');chart.className='kpi-mini-chart';chart.title=caption;
    chart.innerHTML=lineChartSvg(monthly,{compact:true,label:status?'DUT créés, filtrés par état actuel':'DUT créés'});
    card.append(chart);
    const foot = document.createElement(listHref ? 'a' : 'div');
    foot.className = 'kpi-compare';
    if (listHref) foot.href = listHref;
    foot.innerHTML = `<span></span>${listHref ? icon('arrowRight', { size: 13 }) : ''}`;
    foot.querySelector('span').textContent = `vs les ${TREND_DAYS} jours précédents`;
    card.append(foot);
  });
}
