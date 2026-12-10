// Ticket d'incident de transport : même présentation dans l'onglet du dossier et dans la fenêtre de la fiche DUT.
// Aucune donnée ajoutée : la référence est dérivée de l'identifiant déjà enregistré.
import { escapeHtml as esc, formatDateTime } from '../core/utils.js';

const HOUR = 3600000;

/** Référence courte et stable, lisible à voix haute (ex. INC-7F3A). */
export function incidentReference(incident) {
  const raw = String(incident?.id ?? '').replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase();
  return `INC-${raw || '0000'}`;
}

/** Durée entre deux instants, en clair : « moins d’une heure », « 5 h », « 3 j ». */
export function elapsedLabel(fromIso, toIso) {
  const from = new Date(fromIso).getTime();
  const to = toIso ? new Date(toIso).getTime() : Date.now();
  if (!Number.isFinite(from) || !Number.isFinite(to)) return '—';
  const hours = Math.max(0, to - from) / HOUR;
  if (hours < 1) return 'moins d’une heure';
  if (hours < 48) return `${Math.floor(hours)} h`;
  return `${Math.floor(hours / 24)} j`;
}

/** Les deux pastilles du ticket : priorité et état, jamais fusionnées. */
export function incidentTags(incident) {
  const urgent = incident.severity === 'URGENT';
  const resolved = incident.status === 'RESOLVED';
  return `<span class="badge ${urgent ? 'badge-error' : 'badge-neutral'}">${urgent ? 'Urgent' : 'Normal'}</span><span class="badge ${resolved ? 'badge-success' : 'badge-warning'}">${resolved ? 'Résolu' : 'Ouvert'}</span>`;
}

const fieldHtml = ([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;

/**
 * @param {object} incident  incident du dossier (workspace.service)
 * @param {{ canResolve?: boolean }} [options]  canResolve : affiche le bouton « Résoudre l’incident » sur un ticket ouvert
 */
export function incidentTicket(incident, { canResolve = false } = {}) {
  const resolved = incident.status === 'RESOLVED';
  const fields = [
    ['Signalé par', esc(incident.author || '—')],
    ['Signalé le', formatDateTime(incident.createdAt)],
    ['Suivi par', esc(incident.assignee || '—')],
    resolved
      ? ['Traité en', esc(elapsedLabel(incident.createdAt, incident.resolvedAt))]
      : ['Ouvert depuis', esc(elapsedLabel(incident.createdAt))],
  ];
  const foot = resolved
    ? `<footer class="ticket-foot ticket-resolution"><h4>Résolution</h4><p class="preserve-lines">${esc(incident.resolution || '')}</p><small>${formatDateTime(incident.resolvedAt)} · ${esc(incident.resolvedBy || '')}</small></footer>`
    : `<footer class="ticket-foot"><span class="ticket-wait">En attente de résolution</span>${canResolve ? `<button type="button" class="btn btn-secondary" data-resolve="${esc(incident.id)}">Résoudre l’incident</button>` : ''}</footer>`;
  return `<article class="card workspace-card ticket${resolved ? ' is-resolved' : ''}">
    <header class="ticket-head">
      <div class="ticket-title"><span class="ticket-ref">${esc(incidentReference(incident))}</span><h3>${esc(incident.type)}</h3></div>
      <div class="ticket-tags">${incidentTags(incident)}</div>
    </header>
    <dl class="ticket-fields">${fields.map(fieldHtml).join('')}</dl>
    <section class="ticket-body"><h4>Faits constatés</h4><p class="preserve-lines">${esc(incident.description)}</p></section>
    <ol class="ticket-track" aria-label="Avancement du ticket"><li class="is-done">Signalé</li><li${resolved ? ' class="is-done"' : ''}>${resolved ? 'Résolu' : 'Résolution'}</li></ol>
    ${foot}
  </article>`;
}
