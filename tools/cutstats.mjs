import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync('data/sentences.json','utf8'));
// recuento de planos por frase a partir de timeline.ts compilado a mano: contamos "{ k:" por grupo
const src = fs.readFileSync('src/ref/timeline.ts','utf8');
const body = src.slice(src.indexOf('export const TIMELINE'), src.indexOf('export const HUD'));
// cuenta planos totales
const n = (body.match(/\{ k: "/g)||[]).length;
const total = S.reduce((a,s)=>a+s.dur,0);
console.log('planos', n, 'duración', total.toFixed(1), 's', 'media', (total/n).toFixed(2),'s', 'cortes/min', (n/(total/60)).toFixed(1));
