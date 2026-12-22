// Tiempos reales de cada frase del guion, sacados del audio: estimación
// proporcional por caracteres + ajuste a la pausa detectada más cercana.
import { execSync } from "node:child_process";
import fs from "node:fs";

const lines = JSON.parse(fs.readFileSync("data/lines.json", "utf8"));
const out = [];

lines.forEach((text, i) => {
  const file = `public/voice/l_${String(i).padStart(2, "0")}.mp3`;
  const dur = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${file}"`).toString());
  const log = execSync(`ffmpeg -i "${file}" -af silencedetect=noise=-38dB:d=0.12 -f null - 2>&1`, { shell: "bash" }).toString();
  const pauses = [];
  const re = /silence_start: ([0-9.]+)[\s\S]*?silence_end: ([0-9.]+)/g;
  let m;
  while ((m = re.exec(log))) pauses.push({ s: +m[1], e: +m[2], mid: (+m[1] + +m[2]) / 2, len: +m[2] - +m[1] });

  // No partir en "1.200" ni "Robert E. Lee": solo punto + espacio + no-dígito
  // y que la palabra previa no sea una inicial suelta.
  const sentences = text.split(/(?<=[^A-Z][.!?]["”»]?)\s+(?=[^0-9a-z])/).filter(Boolean);
  const total = sentences.reduce((a, s) => a + s.length, 0);
  let acc = 0;
  let prevEnd = 0;
  const res = sentences.map((s, k) => {
    acc += s.length;
    let end = (acc / total) * dur;
    if (k < sentences.length - 1) {
      const cands = pauses.filter((p) => Math.abs(p.mid - end) < 2.2 && p.mid > prevEnd + 0.8);
      if (cands.length) {
        cands.sort((a, b) => Math.abs(a.mid - end) - b.len * 2 - (Math.abs(b.mid - end) - a.len * 2));
        end = cands[0].mid;
      }
    } else end = dur;
    const r = { text: s.trim(), start: +prevEnd.toFixed(2), end: +end.toFixed(2) };
    prevEnd = end;
    return r;
  });
  out.push({ seg: i, dur, sentences: res });
});

fs.writeFileSync("data/sentences.json", JSON.stringify(out, null, 1));
out.forEach((o) => {
  console.log(`SEG ${o.seg} (${o.dur.toFixed(1)}s)`);
  o.sentences.forEach((s) => console.log(`  ${s.start.toFixed(1)}-${s.end.toFixed(1)}  ${s.text.slice(0, 90)}`));
});
