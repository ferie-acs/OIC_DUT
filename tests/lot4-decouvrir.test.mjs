// Lot 4 : page Découvrir sans requête vers une voix off absente.
// Le manifeste js/data/storyboard.timing.json (écrit par scripts/tts.mjs) liste les pistes mesurées ;
// la vue ne demande que celles-là. Tant qu'aucune voix n'est enregistrée, il est vide.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { storyboard } from '../js/data/storyboard.js';

const { voicedSceneIds } = await import('../js/views/decouvrir.view.js');

assert.deepEqual([...voicedSceneIds(null)], []);
assert.deepEqual([...voicedSceneIds({})], []);
assert.deepEqual([...voicedSceneIds('texte')], []);
assert.deepEqual([...voicedSceneIds({ '1.2': 11800, '1.3': 0, '1.4': 'abc', '1.5': -4 })], ['1.2'], 'seules les durées mesurées positives comptent');

const path = 'js/data/storyboard.timing.json';
assert.ok(existsSync(path), `${path} absent : la vue le demanderait et obtiendrait une erreur 404`);
const manifest = JSON.parse(readFileSync(path, 'utf8'));
const scenes = new Set(storyboard.chapters.flatMap((c) => c.scenes.map((s) => s.id)));
for (const id of voicedSceneIds(manifest)) {
  assert.ok(scenes.has(id), `${path} : scène inconnue ${id}`);
  assert.ok(existsSync(`audio/explainer/${id}.m4a`), `${path} annonce la voix de la scène ${id}, mais audio/explainer/${id}.m4a est absent`);
}

// Titre de page : la scène laisse la place au titre et aux contrôles, sans changer le cas sans réserve.
const { applyStageScale } = await import('../js/views/decouvrir.view.js');
const viewportOf = (width) => ({ clientWidth: width, style: { setProperty() {} } });
const win = { innerHeight: 900 };
assert.equal(applyStageScale(viewportOf(1920), win), applyStageScale(viewportOf(1920), win, 0), 'sans réserve : calcul d’origine');
assert.equal(applyStageScale(viewportOf(1920), win), (900 * 0.72) / 1080, 'sans réserve : 72 % de la fenêtre');
assert.equal(applyStageScale(viewportOf(1920), win, 400), 500 / 1080, 'réserve de 400 px : la scène prend les 500 px restants');
assert.equal(applyStageScale(viewportOf(1920), win, 100), (900 * 0.72) / 1080, 'petite réserve : le plafond de 72 % reste la règle');
assert.equal(applyStageScale(viewportOf(600), win, 400), 600 / 1920, 'scène limitée par la largeur : la réserve n’y change rien');
assert.equal(applyStageScale(viewportOf(1920), win, 5000), (900 * 0.4) / 1080, 'réserve plus haute que la fenêtre : la scène garde 40 % de la hauteur');
assert.equal(applyStageScale(viewportOf(390), { innerHeight: 664 }, 661), 390 / 1920, 'téléphone bas : la scène reste limitée par la largeur, pas réduite à une vignette');

console.log(`Lot 4 : Découvrir ne demande que les voix présentes (${voicedSceneIds(manifest).size} piste(s) au manifeste), scène ajustée au titre de page.`);
