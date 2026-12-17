// Vérifie la cohérence des modules : identifiants, réponses, widgets, vocabulaire.
// Usage : npm run check:content [-- --module <id>]
import { build } from 'esbuild';
import { readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = resolve('src/content/modules');
const only = process.argv.includes('--module') ? process.argv[process.argv.indexOf('--module') + 1] : null;
const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && (!only || f === `${only}.ts`));

/**
 * Biais de longueur : la bonne réponse ne doit pas se repérer à sa taille.
 * Par question : longueur de chaque bonne réponse entre LEN_MIN et LEN_MAX fois la moyenne des mauvaises.
 * Par module : la bonne réponse est strictement la plus longue dans au plus LONGEST_MAX des questions
 * (le hasard donne 25 % avec 4 options).
 */
const LEN_MIN = 0.75;
const LEN_MAX = 1.25;
const LONGEST_MAX = 0.35;
const out = mkdtempSync(join(tmpdir(), 'cl-content-'));

await build({
  entryPoints: files.map((f) => join(dir, f)),
  outdir: out,
  format: 'esm',
  bundle: true,
  platform: 'node',
  logLevel: 'error',
  outExtension: { '.js': '.mjs' },
});

const WIDGETS = new Set([
  'vehicle3d', 'can-bus', 'keyless-relay', 'password-entropy', 'hash-lab', 'cipher-lab',
  'sqli-lab', 'xss-lab', 'jwt-lab', 'phishing-lab', 'subnet-lab', 'port-scan-lab',
]);
const FORBIDDEN = [
  [/\bcrypt(age|er|é|ée|és|ées)\b/i, '« cryptage / crypter » : utiliser chiffrement / chiffrer'],
  [/\bdécrypt(age|er)\b/i, '« décrypter » : préférer déchiffrer (sauf cassage sans clé)'],
  [/\bcheck(er|é)\b/i, 'franglais « checker »'],
  [/\bbypass(er|é)\b/i, 'franglais « bypasser »'],
  [/Dans cette leçon,? nous allons/i, 'phrase de remplissage'],
  [/Il est important de noter/i, 'phrase de remplissage'],
];

const errors = [];
const warnings = [];
const vulnIds = new Map();
let stats = { modules: 0, lessons: 0, vulns: 0, questions: 0, terms: 0 };

let bias = { n: 0, longest: 0 };
const checkQ = (q, where) => {
  const ans = Array.isArray(q.answer) ? q.answer : [q.answer];
  const len = q.options.map((o) => o.length);
  const wrong = len.filter((_, i) => !ans.includes(i));
  if (wrong.length) {
    const avg = wrong.reduce((a, b) => a + b, 0) / wrong.length;
    for (const a of ans) {
      const r = len[a] / avg;
      if (r > LEN_MAX || r < LEN_MIN)
        errors.push(`${where} : longueur de la bonne réponse = ${r.toFixed(2)} × la moyenne des mauvaises (attendu ${LEN_MIN}–${LEN_MAX})`);
    }
    bias.n++;
    if (ans.some((a) => len[a] > Math.max(...wrong))) bias.longest++;
  }
  if (!q.options?.length || q.options.length < 2) errors.push(`${where} : moins de 2 options`);
  for (const a of ans) if (!(a >= 0 && a < q.options.length)) errors.push(`${where} : réponse ${a} hors limites`);
  if (!q.explain) errors.push(`${where} : explication manquante`);
  stats.questions++;
};

const scanText = (s, where) => {
  for (const [re, msg] of FORBIDDEN) if (re.test(s)) warnings.push(`${where} : ${msg} → « ${s.match(re)[0]} »`);
};

for (const f of files) {
  const mod = (await import(pathToFileURL(join(out, f.replace(/\.ts$/, '.mjs'))).href)).default;
  stats.modules++;
  const w = mod.id;
  bias = { n: 0, longest: 0 };
  if (`${mod.id}.ts` !== f) errors.push(`${f} : id « ${mod.id} » différent du nom de fichier`);
  const json = JSON.stringify(mod);
  scanText(json, w);
  const lessonIds = new Set();
  for (const l of mod.lessons) {
    stats.lessons++;
    const wl = `${w}/${l.id}`;
    if (lessonIds.has(l.id)) errors.push(`${wl} : id de leçon dupliqué`);
    lessonIds.add(l.id);
    if (l.quiz.length < 3) warnings.push(`${wl} : seulement ${l.quiz.length} questions de quiz`);
    l.quiz.forEach((q, i) => checkQ(q, `${wl} quiz ${i}`));
    l.blocks.forEach((b, i) => {
      if (b.type === 'vuln') {
        stats.vulns++;
        if (vulnIds.has(b.vuln.id)) errors.push(`${wl} : fiche ${b.vuln.id} déjà définie dans ${vulnIds.get(b.vuln.id)}`);
        vulnIds.set(b.vuln.id, wl);
        if (!b.vuln.fixes?.length) errors.push(`${wl} : fiche ${b.vuln.id} sans correctif`);
      }
      if (b.type === 'widget' && !WIDGETS.has(b.id)) errors.push(`${wl} bloc ${i} : widget inconnu ${b.id}`);
      if (b.type === 'check') checkQ(b.question, `${wl} check ${i}`);
      if (b.type === 'terms') stats.terms += b.items.length;
      if (b.type === 'table') b.rows.forEach((r, j) => r.length !== b.head.length && errors.push(`${wl} bloc ${i} ligne ${j} : ${r.length} cellules pour ${b.head.length} colonnes`));
    });
  }
  if (mod.exam.length < 10) warnings.push(`${w} : examen de ${mod.exam.length} questions`);
  mod.exam.forEach((q, i) => checkQ(q, `${w} examen ${i}`));
  if (bias.n && bias.longest / bias.n > LONGEST_MAX)
    errors.push(`${w} : la bonne réponse est la plus longue dans ${Math.round((100 * bias.longest) / bias.n)} % des questions (maximum ${LONGEST_MAX * 100} %)`);
  const dist = [0, 0, 0, 0];
  [...mod.exam, ...mod.lessons.flatMap((l) => l.quiz)].forEach((q) => typeof q.answer === 'number' && q.answer < 4 && dist[q.answer]++);
  const tot = dist.reduce((a, b) => a + b, 0);
  if (tot && Math.max(...dist) / tot > 0.45) warnings.push(`${w} : bonnes réponses peu variées ${JSON.stringify(dist)}`);
}

rmSync(out, { recursive: true, force: true });
console.log(stats);
warnings.forEach((m) => console.warn('⚠', m));
errors.forEach((m) => console.error('✗', m));
console.log(`${errors.length} erreur(s), ${warnings.length} avertissement(s)`);
process.exit(errors.length ? 1 : 0);
