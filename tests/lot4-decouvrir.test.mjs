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

console.log(`Lot 4 : Découvrir ne demande que les voix présentes (${voicedSceneIds(manifest).size} piste(s) au manifeste).`);
