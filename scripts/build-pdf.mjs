/**
 * Genera docs/files/cv-es.pdf y cv-en.pdf a partir de docs/data/cv.json.
 *
 * Uso: node scripts/build-pdf.mjs
 * Necesita Chrome. Si no se llama "google-chrome", indica su ruta en CHROME_PATH.
 */
import { execFileSync } from 'node:child_process';
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = process.env.CHROME_PATH || 'google-chrome';
const DOCS = new URL('../docs/', import.meta.url);
const ASSETS = new URL('pdf/', import.meta.url);
// Los QR de scripts/pdf/ apuntan a esta misma dirección, con ?lang=es o ?lang=en.
const WEB = 'https://adriso94yo.github.io/docs/';

const LABELS = {
  es: { digital: 'Ver CV digital', updated: 'Actualizado', locale: 'es-ES' },
  en: { digital: 'View digital CV', updated: 'Updated', locale: 'en-GB' }
};

const esc = value => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeUrl = url => (/^(https?:|mailto:|tel:)/i.test(url || '') ? url : '');
const link = (text, url) => (safeUrl(url) ? `<a href="${esc(url)}">${esc(text)}</a>` : esc(text));
const cssString = text => `"${text.replace(/["\\]/g, '\\$&').replace(/\s+/g, ' ')}"`;

function buildHtml(cv, lang, qr) {
  const labels = LABELS[lang];
  const loc = value => (typeof value === 'string' ? value : value?.[lang] || value?.en || value?.es || '');
  const text = key => loc(cv.texts?.[key]);
  const section = (title, body) => (body ? `<section><h2>${esc(title)}</h2>${body}</section>` : '');
  const bullets = items => (items.length ? `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : '');
  const names = list => (list?.length ? `<p>${list.map(i => esc(loc(i))).join(' · ')}</p>` : '');
  const detail = (key, value) => (value ? `<p class="detail"><b>${esc(text(key))}:</b> ${esc(value)}</p>` : '');
  const entry = (title, sub, period, body = '') => `
    <article>
      <div class="row"><h3>${title}</h3><span class="period">${esc(period)}</span></div>
      ${sub ? `<p class="sub">${sub}</p>` : ''}
      ${body}
    </article>`;

  const webUrl = `${WEB}?lang=${lang}`;
  const webLabel = WEB.replace(/^https:\/\/|\/$/g, '');
  // El enlace a la propia web ya aparece destacado como CV digital.
  const contact = [
    esc(text('profile.location')),
    ...(cv.links || [])
      .filter(l => safeUrl(l.url) && !l.url.startsWith(new URL(WEB).origin))
      .map(l => link(loc(l.label), l.url))
  ].filter(Boolean);

  const experience = (cv.experience || []).map(job => entry(
    esc(loc(job.role)),
    [link(job.company, job.url), esc(loc(job.place))].filter(Boolean).join(' · '),
    loc(job.period),
    bullets((job.paragraphs?.[lang]?.length ? job.paragraphs[lang] : job.paragraphs?.en || []).map(esc))
      + detail('labels.specialties', job.specialties)
      + detail('labels.tools', job.tools)
  )).join('');

  const projects = (cv.projects || []).map(p => entry(
    link(loc(p.title), p.url),
    [p.client, loc(p.location), loc(p.role)].filter(Boolean).map(esc).join(' · '),
    p.year ?? '',
    (loc(p.description) ? `<p>${esc(loc(p.description))}</p>` : '') + detail('labels.tools', p.tools)
  )).join('');

  const education = (cv.education || [])
    .map(e => entry(esc(loc(e.title)), link(loc(e.school), e.url), loc(e.period))).join('');

  const updated = new Intl.DateTimeFormat(labels.locale, { dateStyle: 'long', timeZone: 'Europe/Madrid' })
    .format(new Date());

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${esc(cv.profile.name)} · CV</title>
<style>
  ${[400, 600, 700].map(w => `@font-face { font-family: Inter; font-weight: ${w}; src: url("${new URL(`inter-latin-${w}-normal.woff2`, ASSETS)}"); }`).join('\n  ')}
  @page {
    size: A4;
    margin: 13mm 16mm 16mm;
    @bottom-left { content: ${cssString(`${cv.profile.name} · ${webLabel}`)}; font: 7.5pt Inter; color: #666; }
    @bottom-right { content: ${cssString(`${labels.updated}: ${updated} · `)} counter(page) "/" counter(pages); font: 7.5pt Inter; color: #666; }
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font: 8.8pt/1.42 Inter, Arial, sans-serif; color: #222; }
  a { color: #7a4f0c; text-decoration: underline; text-decoration-color: #cdb58c; text-underline-offset: 2px; }
  header { display: flex; justify-content: space-between; gap: 10mm; }
  h1 { font-size: 20pt; line-height: 1.15; letter-spacing: -0.02em; color: #111; }
  .title { font-size: 11pt; font-weight: 600; color: #555; margin: 1mm 0 2.5mm; }
  .digital { font-weight: 600; margin-top: 1mm; }
  .qr { flex: none; width: 21mm; height: 21mm; }
  .qr svg { display: block; width: 100%; height: 100%; }
  .summary { margin-top: 3.5mm; }
  section { margin-top: 4.5mm; }
  h2 { font-size: 9pt; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #111; border-bottom: 0.3mm solid #222; padding-bottom: 1mm; margin-bottom: 2mm; break-after: avoid; }
  article { break-inside: avoid; margin-bottom: 2.8mm; }
  article:last-child { margin-bottom: 0; }
  .row { display: flex; justify-content: space-between; gap: 6mm; align-items: baseline; }
  h3 { font-size: 9.6pt; font-weight: 600; color: #111; }
  .period { flex: none; font-size: 8.3pt; color: #555; }
  .sub { color: #444; }
  ul { padding-left: 4mm; margin: 0.6mm 0; }
  li { break-inside: avoid; }
  .detail { font-size: 8.1pt; color: #555; }
  b { font-weight: 600; }
</style>
</head>
<body>
  <header>
    <div>
      <h1>${esc(cv.profile.name)}</h1>
      <p class="title">${esc(text('profile.title'))}</p>
      <p>${contact.join(' · ')}</p>
      <p class="digital">${esc(labels.digital)}: ${link(webLabel, webUrl)}</p>
    </div>
    <a class="qr" href="${webUrl}" aria-label="${labels.digital}">${qr}</a>
  </header>
  <p class="summary">${esc(text('profile.summary'))}</p>
  ${section(text('sections.experience'), experience)}
  ${section(text('sections.projects'), projects)}
  ${section(text('sections.education'), education)}
  ${section(text('sections.skills'), names(cv.software))}
  ${section(text('skills.competencies'), names(cv.skills))}
  ${section(text('sections.certifications'), bullets((cv.certifications || []).map(c => link(loc(c.title), c.url))))}
  ${section(text('sections.collabs'), bullets((cv.collaborations || []).map(c =>
    `<b>${esc(c.partner)}:</b> ${[loc(c.project), loc(c.location)].filter(Boolean).map(esc).join(', ')}`)))}
  ${section(text('skills.languages'), names((cv.languages?.[lang] || []).map(l => `${l.name}: ${l.level}`)))}
</body>
</html>`;
}

const cv = JSON.parse((await readFile(new URL('data/cv.json', DOCS), 'utf8')).replace(/^\uFEFF/, ''));
const tmp = await mkdtemp(join(tmpdir(), 'cv-pdf-'));
try {
  const langs = ['es', 'en'];
  for (const lang of langs) {
    const html = join(tmp, `${lang}.html`);
    const pdf = join(tmp, `${lang}.pdf`);
    await writeFile(html, buildHtml(cv, lang, await readFile(new URL(`qr-${lang}.svg`, ASSETS), 'utf8')));
    execFileSync(CHROME, [
      '--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer',
      `--user-data-dir=${join(tmp, 'chrome')}`, `--print-to-pdf=${pdf}`, html
    ], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 60_000 });
    if ((await readFile(pdf)).subarray(0, 5).toString() !== '%PDF-') throw new Error(`Chrome no generó el PDF "${lang}".`);
  }
  // Los dos PDF se sustituyen solo cuando ambos se han generado bien.
  for (const lang of langs) await copyFile(join(tmp, `${lang}.pdf`), fileURLToPath(new URL(`files/cv-${lang}.pdf`, DOCS)));
  console.log('PDF generados: cv-es.pdf y cv-en.pdf');
} finally {
  await rm(tmp, { recursive: true, force: true, maxRetries: 5 });
}
