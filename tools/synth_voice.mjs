// Locución con msedge-tts (es-ES-AlvaroNeural, ritmo -2%) para el guion de video1_6niveles.
// Uso: node tools/synth_voice.mjs
import fs from 'node:fs';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'data', 'voice');
fs.mkdirSync(OUT, { recursive: true });
const VOICE = 'es-ES-AlvaroNeural';
const RATE = '-2%';

const lines = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lines.json'), 'utf8'));

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const readStream = (s) => new Promise((res, rej) => { const c = []; s.on('data', (d) => c.push(d)); s.on('end', () => res(Buffer.concat(c))); s.on('error', rej); });

async function main() {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  for (let i = 0; i < lines.length; i++) {
    const base = path.join(OUT, `l_${String(i).padStart(2, '0')}`);
    const { audioStream } = tts.toStream(esc(lines[i]), { rate: RATE });
    const buf = await readStream(audioStream);
    fs.writeFileSync(base + '.mp3', buf);
    console.log(`${i + 1}/${lines.length} -> ${base}.mp3 (${buf.length} bytes)`);
  }
  tts.close();
}
main();
