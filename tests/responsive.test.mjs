// Responsivité : fonctions pures de js/core/responsive.js (tableaux en fiches, onglets, grilles)
// et coupure des libellés d'axe de js/core/chartjs.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { columnLabels, primaryIndex, isActionLabel, tabScrollDelta, fillStart, DESKTOP_MIN } from '../js/core/responsive.js';
import { wrapLabel } from '../js/core/chartjs.js';

const th = (text, { span = 1, primary = false, label } = {}) => ({ textContent: text, colSpan: span, dataset: label ? { label } : {}, hasAttribute: (n) => n === 'data-primary' && primary });

test('libellés de colonnes : texte nettoyé, colspan déplié, data-label prioritaire', () => {
  const labels = columnLabels([th('  Date '), th('Montant\n TTC'), th('Période', { span: 2 }), th('x', { label: 'Libellé' })]);
  assert.deepEqual(labels.map((l) => l.text), ['Date', 'Montant TTC', 'Période', 'Période', 'Libellé']);
});

test('colonne principale : en-tête data-primary, sinon la première', () => {
  assert.equal(primaryIndex(columnLabels([th('Date'), th('Code', { primary: true }), th('État')])), 1);
  assert.equal(primaryIndex(columnLabels([th('Date'), th('Code')])), 0);
});

test('colonne d’actions : en-tête vide ou « Action(s) »', () => {
  assert.equal(isActionLabel(''), true);
  assert.equal(isActionLabel('  '), true);
  assert.equal(isActionLabel('Actions'), true);
  assert.equal(isActionLabel('action'), true);
  assert.equal(isActionLabel('Action corrective'), false);
  assert.equal(isActionLabel('État'), false);
});

test('onglet actif : aucun défilement s’il est visible, centré sinon', () => {
  assert.equal(tabScrollDelta(0, 300, 20, 80), 0);
  assert.equal(tabScrollDelta(0, 300, 400, 100), 300); // 400 - (300 - 100) / 2
  assert.equal(tabScrollDelta(100, 300, 40, 60), -180);
});

test('grille : la dernière tuile s’étend seulement si la ligne est incomplète', () => {
  const ends = [100, 210, 320]; // trois pistes de 100 px, espacement 10 px
  assert.equal(fillStart(ends, 0, 100), 1); // tuile seule en colonne 1 : s’étend depuis la colonne 1
  assert.equal(fillStart(ends, 110, 210), 2); // dernière en colonne 2 : s’étend depuis la colonne 2
  assert.equal(fillStart(ends, 220, 320), 0); // ligne complète
  assert.equal(fillStart([100], 0, 100), 0); // une seule colonne
});

test('seuil bureau commun', () => { assert.equal(DESKTOP_MIN, 1280); });

test('libellé d’axe : deux lignes au plus, coupure entre les mots', () => {
  assert.equal(wrapLabel('ABIDJAN SIEGE', 14), 'ABIDJAN SIEGE');
  assert.deepEqual(wrapLabel('Destinataire incomplet', 14), ['Destinataire', 'incomplet']);
  assert.deepEqual(wrapLabel('Carte de transport absente', 14), ['Carte de', 'transport…']);
  assert.deepEqual(wrapLabel('Anticonstitutionnellement long', 14), ['Anticonstitut…', 'long']);
  assert.equal(wrapLabel('', 14), '');
});
