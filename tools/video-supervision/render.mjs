/**
 * Export MP4 de la vidéo « Supervision DUT » (démonstration, données fictives).
 *
 * Le temps est piloté image par image : window.__demo.seek(ms), capture, puis
 * assemblage ffmpeg. Le rendu est identique à chaque exécution.
 *
 * Usage (depuis la racine du dépôt, un serveur doit servir ce dossier) :
 *   python3 -m http.server 8090 --directory tools/video-supervision
 *   node tools/video-supervision/render.mjs --port 8090
 *
 * Réutilise Playwright installé dans tools/video-export (npm install là-bas).
 * Sortie : output/video/supervision-dut.mp4
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '../video-export/node_modules/playwright/index.mjs';

const FPS = 25, W = 1920, H = 1080;
const port = Number(process.argv[process.argv.indexOf('--port') + 1]) || 8090;
const ROOT = resolve(import.meta.dirname, '..', '..');
const OUT = resolve(ROOT, 'output/video');
const TMP = resolve(OUT, 'supervision-frames');
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true });

const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`http://localhost:${port}/index.html?render=1`);
await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
const total = Math.round(await page.evaluate(() => window.__demo.duration) * FPS);
for (let f = 0; f < total; f++) {
  await page.evaluate(ms => window.__demo.seek(ms), f * 1000 / FPS);
  await page.screenshot({ path: `${TMP}/f_${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
  if (f % 100 === 0) console.log(`image ${f}/${total}`);
}
await browser.close();
execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', `${TMP}/f_%05d.jpg`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', resolve(OUT, 'supervision-dut.mp4')], { stdio: 'inherit' });
rmSync(TMP, { recursive: true, force: true });
console.log('→ output/video/supervision-dut.mp4');
