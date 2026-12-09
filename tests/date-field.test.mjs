// Lot 4 : champs de date et d'heure affichés en français (js/core/date-field.js).
// Conversions pures, sans navigateur : la valeur native ISO est la seule chose soumise aux filtres et formulaires.
import assert from 'node:assert/strict';
import { isoToDisplay, displayToIso, maskDigits, DATE_KINDS } from '../js/core/date-field.js';

/* ===== ISO → affichage ===== */
assert.equal(isoToDisplay('date', '2026-12-09'), '09/12/2026');
assert.equal(isoToDisplay('date', '2024-02-29'), '29/02/2024', 'année bissextile');
assert.equal(isoToDisplay('date', ''), '');
assert.equal(isoToDisplay('date', null), '');
assert.equal(isoToDisplay('date', '2026-02-30'), '', 'date calendaire impossible');
assert.equal(isoToDisplay('date', '09/12/2026'), '', 'une valeur non ISO n’est pas recopiée');
assert.equal(isoToDisplay('time', '08:05'), '08:05');
assert.equal(isoToDisplay('time', '23:59:00'), '23:59', 'secondes nulles masquées');
assert.equal(isoToDisplay('time', '23:59:30'), '23:59:30', 'secondes significatives conservées');
assert.equal(isoToDisplay('time', '24:00'), '');
assert.equal(isoToDisplay('datetime-local', '2026-12-15T08:30'), '15/12/2026 08:30');
assert.equal(isoToDisplay('datetime-local', '2026-12-15T08:30:00'), '15/12/2026 08:30');
assert.equal(isoToDisplay('datetime-local', '2026-12-15'), '', 'heure manquante');
assert.equal(isoToDisplay('month', '2026-12'), '', 'type non pris en charge');

/* ===== Saisie → ISO ===== */
assert.equal(displayToIso('date', '09/12/2026'), '2026-12-09');
assert.equal(displayToIso('date', ' 9/1/2026 '), '2026-01-09', 'jour et mois sur un chiffre');
assert.equal(displayToIso('date', '09.12.2026'), '2026-12-09');
assert.equal(displayToIso('date', '09-12-2026'), '2026-12-09');
assert.equal(displayToIso('date', '09122026'), '2026-12-09', 'chiffres seuls');
assert.equal(displayToIso('date', ''), '', 'champ vidé');
assert.equal(displayToIso('date', '   '), '');
assert.equal(displayToIso('date', '31/02/2026'), null, '31 février');
assert.equal(displayToIso('date', '29/02/2025'), null, '2025 n’est pas bissextile');
assert.equal(displayToIso('date', '29/02/2000'), '2000-02-29', '2000 est bissextile');
assert.equal(displayToIso('date', '29/02/1900'), null, '1900 ne l’est pas');
assert.equal(displayToIso('date', '12/13/2026'), null, 'ordre américain refusé, pas inversé en silence');
assert.equal(displayToIso('date', '09/12/26'), null, 'année sur quatre chiffres');
assert.equal(displayToIso('date', '09/12'), null, 'saisie partielle');
assert.equal(displayToIso('date', 'demain'), null);
assert.equal(displayToIso('date', '2026-12-09'), null, 'le format ISO n’est pas une saisie française');
assert.equal(displayToIso('time', '14:30'), '14:30');
assert.equal(displayToIso('time', '9:05'), '09:05');
assert.equal(displayToIso('time', '14h30'), '14:30');
assert.equal(displayToIso('time', '14h'), '14:00');
assert.equal(displayToIso('time', '1430'), '14:30');
assert.equal(displayToIso('time', '14:30:15'), '14:30:15');
assert.equal(displayToIso('time', '24:00'), null);
assert.equal(displayToIso('time', '12:60'), null);
assert.equal(displayToIso('time', '2'), null, 'une heure seule sans « h » est ambiguë');
assert.equal(displayToIso('datetime-local', '15/12/2026 08:30'), '2026-12-15T08:30');
assert.equal(displayToIso('datetime-local', '15/12/2026   8h30'), '2026-12-15T08:30');
assert.equal(displayToIso('datetime-local', '15/12/2026 à 08:30'), '2026-12-15T08:30');
assert.equal(displayToIso('datetime-local', '151220260830'), '2026-12-15T08:30');
assert.equal(displayToIso('datetime-local', '15/12/2026'), null, 'heure manquante');
assert.equal(displayToIso('datetime-local', '31/04/2026 08:30'), null);
assert.equal(displayToIso('week', '2026-W50'), null, 'type non pris en charge');

/* ===== Aller-retour : la valeur ISO ressort identique ===== */
for (const [type, iso] of [['date', '2026-01-31'], ['date', '1999-12-31'], ['time', '00:00'], ['time', '23:59'], ['datetime-local', '2026-12-15T08:30'], ['datetime-local', '2027-02-28T23:05']]) {
  assert.equal(displayToIso(type, isoToDisplay(type, iso)), iso, `${type} ${iso}`);
}

/* ===== Masque de saisie (pavé numérique) ===== */
assert.equal(maskDigits('date', '0'), '0');
assert.equal(maskDigits('date', '091'), '09/1');
assert.equal(maskDigits('date', '09122'), '09/12/2');
assert.equal(maskDigits('date', '091220261'), '09/12/2026', 'chiffres en trop ignorés');
assert.equal(maskDigits('time', '143'), '14:3');
assert.equal(maskDigits('datetime-local', '1512202608'), '15/12/2026 08');
assert.equal(maskDigits('datetime-local', '151220260830'), '15/12/2026 08:30');
assert.equal(displayToIso('date', maskDigits('date', '09122026')), '2026-12-09');

/* ===== Libellés en français ===== */
for (const kind of Object.values(DATE_KINDS)) {
  assert.match(kind.placeholder, /^(jj\/mm\/aaaa)?( ?hh:mm)?$/);
  assert.match(kind.hint, /^Format : /);
}

console.log('Lot 4 : conversions ISO ⇄ jj/mm/aaaa et hh:mm (24 h), dates impossibles refusées, masque de saisie.');
