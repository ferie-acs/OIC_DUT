// Accord en nombre des libellés d'interface : 0 et 1 au singulier, à partir de 2 au pluriel (règle française).
import assert from 'node:assert/strict';
import { plural } from '../js/core/utils.js';

assert.equal(plural(0, 'incident ouvert', 'incidents ouverts'), 'incident ouvert', '0 : singulier en français');
assert.equal(plural(1, 'incident ouvert', 'incidents ouverts'), 'incident ouvert');
assert.equal(plural(2, 'incident ouvert', 'incidents ouverts'), 'incidents ouverts');
assert.equal(plural(56, 'action à suivre', 'actions à suivre'), 'actions à suivre');
assert.equal(plural(1.5, 'tonne', 'tonnes'), 'tonne', 'moins de 2 : singulier');
assert.equal(plural(-3, 'jour', 'jours'), 'jours', 'la valeur absolue fait foi');
assert.equal(plural(3, 'numéro'), 'numéros', 'pluriel régulier par défaut');
assert.equal(plural(4, 'DUT', 'DUT'), 'DUT', 'mot invariable');
assert.equal(plural('12', 'contrat'), 'contrats', 'un nombre transmis en texte est lu comme un nombre');
assert.equal(plural(undefined, 'message'), 'message', 'valeur absente : singulier, sans erreur');
assert.equal(plural(Number.NaN, 'message'), 'message');
console.log('accord : ok');
