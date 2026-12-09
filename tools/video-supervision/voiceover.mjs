/**
 * Voix off de la vidéo « Supervision DUT » (HeyGen, français).
 *
 * 1. Génère une piste par passage de narration.json avec le script HeyGen du
 *    skill media-use (une prise existante est réutilisée, sauf --force).
 * 2. Mesure chaque prise ; si elle déborde sur le passage suivant, elle est
 *    légèrement accélérée (15 % au maximum) et signalée.
 * 3. Place chaque prise à son temps, normalise le volume (−16 LUFS) et intègre
 *    la piste au MP4 sans réencoder l'image.
 *
 * Usage (depuis la racine du dépôt, sur le Mac) :
 *   npx hyperframes auth status          # sinon : npx hyperframes auth login
 *   node tools/video-supervision/voiceover.mjs
 *   node tools/video-supervision/voiceover.mjs --list-voices   # voix disponibles
 *   node tools/video-supervision/voiceover.mjs --voice <voice_id> --force
 *
 * Entrée : output/video/supervision-dut.mp4
 * Sortie : output/video/supervision-dut-voix.mp4 (+ prises dans audio/supervision/)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const ROOT = resolve(import.meta.dirname, '..', '..');
const TTS = opt('--tts') || resolve(homedir(), '.agents/skills/media-use/audio/scripts/heygen-tts.mjs');
const VIDEO_IN = resolve(ROOT, 'output/video/supervision-dut.mp4');
const VIDEO_OUT = resolve(ROOT, 'output/video/supervision-dut-voix.mp4');
const TAKES = resolve(ROOT, 'audio/supervision');
const plan = JSON.parse(readFileSync(resolve(import.meta.dirname, 'narration.json'), 'utf8'));

for (const [bin, hint] of [['ffmpeg', 'brew install ffmpeg'], ['ffprobe', 'brew install ffmpeg']]) {
  try { execFileSync('which', [bin], { stdio: 'pipe' }); } catch { console.error(`Outil manquant : ${bin} (${hint})`); process.exit(1); }
}
if (!existsSync(TTS)) { console.error(`Script HeyGen introuvable : ${TTS}\nPréciser son chemin avec --tts <chemin>.`); process.exit(1); }
if (args.includes('--list-voices')) { execFileSync('node', [TTS, '--list'], { stdio: 'inherit' }); process.exit(0); }
if (!existsSync(VIDEO_IN)) { console.error(`Vidéo introuvable : ${VIDEO_IN}`); process.exit(1); }

mkdirSync(TAKES, { recursive: true });
const voice = opt('--voice');
const force = args.includes('--force');
const duration = s => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', s]).toString().trim());

const takes = plan.segments.map((seg, i) => {
  const file = resolve(TAKES, `${seg.id}.wav`);
  if (force || !existsSync(file)) {
    console.log(`génération ${seg.id}…`);
    const ttsArgs = [TTS, seg.text, '-o', file, '--lang', plan.lang];
    if (voice) ttsArgs.push('--voice', voice);
    execFileSync('node', ttsArgs, { stdio: 'inherit' });
  }
  const next = plan.segments[i + 1];
  const room = (next ? next.start : plan.duration - 0.6) - seg.start - 0.25;
  const len = duration(file);
  let tempo = 1;
  if (len > room) tempo = Math.min(len / room, 1.15);
  const fits = len / tempo <= room + 0.05;
  console.log(`${seg.id}  ${len.toFixed(1)} s pour ${room.toFixed(1)} s disponibles${tempo > 1 ? `  → accéléré ×${tempo.toFixed(2)}` : ''}${fits ? '' : '  ⚠ déborde encore : raccourcir le texte dans narration.json'}`);
  return { file, start: seg.start, tempo };
});

const inputs = takes.flatMap(t => ['-i', t.file]);
const chains = takes.map((t, i) => {
  const ms = Math.round(t.start * 1000);
  return `[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=mono,${t.tempo > 1 ? `atempo=${t.tempo.toFixed(3)},` : ''}adelay=${ms}:all=1[a${i}]`;
});
const mix = `${takes.map((_, i) => `[a${i}]`).join('')}amix=inputs=${takes.length}:normalize=0,apad,atrim=0:${plan.duration},loudnorm=I=-16:TP=-1.5:LRA=11,aformat=sample_rates=48000:channel_layouts=stereo[vo]`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', VIDEO_IN, ...inputs,
  '-filter_complex', [...chains, mix].join(';'),
  '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(plan.duration), '-movflags', '+faststart', VIDEO_OUT], { stdio: 'inherit' });
console.log(`→ ${VIDEO_OUT}`);
