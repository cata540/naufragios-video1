// Sintetiza un solo segmento: node tools/synth_one.mjs <indice> <salida.mp3>
import fs from 'node:fs';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
const ROOT = path.resolve(import.meta.dirname, '..');
const lines = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lines.json'), 'utf8'));
const i = Number(process.argv[2]);
const out = process.argv[3];
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tts = new MsEdgeTTS();
await tts.setMetadata('es-ES-AlvaroNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
const { audioStream } = tts.toStream(esc(lines[i]), { rate: '-2%' });
const c = [];
await new Promise((res, rej) => { audioStream.on('data', (d) => c.push(d)); audioStream.on('end', res); audioStream.on('error', rej); });
fs.writeFileSync(out, Buffer.concat(c));
tts.close();
console.log('ok', out, Buffer.concat(c).length);
