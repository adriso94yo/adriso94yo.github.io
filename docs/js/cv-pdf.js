/**
 * Crea el CV en PDF en el navegador, con los datos de cv.json y en el idioma indicado.
 * app.js carga este archivo, pdfmake y las fuentes solo cuando se pulsa "Descargar PDF".
 */
window.createCvPdf = async function (cv, lang) {
  'use strict';

  const WEB = 'https://adriso94yo.github.io/docs/';
  const LABELS = {
    es: { digital: 'Ver CV digital', updated: 'Actualizado', locale: 'es-ES' },
    en: { digital: 'View digital CV', updated: 'Updated', locale: 'en-GB' }
  }[lang];
  const LINK_COLOR = '#7a4f0c';
  const WIDTH = 505; // A4 menos los márgenes laterales, en puntos

  // Las mismas fuentes que la web: títulos, texto y datos técnicos
  const fontUrl = file => new URL(`fonts/${file}.ttf`, document.baseURI).href;
  pdfMake.setFonts({
    Display: { normal: fontUrl('space-grotesk-600'), bold: fontUrl('space-grotesk-700') },
    Body: { normal: fontUrl('inter-400'), bold: fontUrl('inter-600') },
    Mono: { normal: fontUrl('jetbrains-mono-400'), bold: fontUrl('jetbrains-mono-700') }
  });

  const loc = value => (typeof value === 'string' ? value : value?.[lang] || value?.en || value?.es || '');
  const text = key => loc(cv.texts?.[key]);
  const safe = url => /^(https?:|mailto:|tel:)/i.test(url || '');
  const link = (label, url) => (safe(url)
    ? { text: label, link: url, color: LINK_COLOR, decoration: 'underline', decorationColor: '#cdb58c' }
    : { text: label });
  // Une trozos de texto con " · " y descarta los vacíos
  const join = parts => parts
    .filter(p => (typeof p === 'string' ? p : p?.text))
    .flatMap((p, i) => (i ? [' · ', p] : [p]));
  const bullets = (items, after = 2) => ({ ul: items, markerColor: '#222222', margin: [0, 2, 0, after] });
  const detail = (key, value) => (value
    ? [{ text: [{ text: `${text(key)}: `, font: 'Mono', bold: true, fontSize: 7.2, color: '#333333' }, value], fontSize: 8, color: '#555555', margin: [0, 1, 0, 0] }]
    : []);

  const entry = (title, sub, period, body = []) => ({
    unbreakable: true,
    margin: [0, 0, 0, 7],
    stack: [
      {
        columns: [
          { width: '*', text: title, font: 'Display', bold: true, fontSize: 11, lineHeight: 1.05, color: '#111111' },
          { width: 'auto', noWrap: true, text: String(period || ''), font: 'Mono', fontSize: 7.6, color: '#555555', margin: [0, 2, 0, 0] }
        ],
        columnGap: 16
      },
      ...(sub.length ? [{ text: sub, bold: true, color: '#555555', margin: [0, 1, 0, 0] }] : []),
      ...body
    ]
  });

  // El título de sección va en el mismo bloque que su primer elemento, para que no quede solo al final de una página
  const section = (key, items) => {
    if (!items.length) return [];
    const heading = [
      { text: text(key).toUpperCase(), font: 'Display', bold: true, fontSize: 13, characterSpacing: 0.4, lineHeight: 1, color: LINK_COLOR },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: WIDTH, y2: 0, lineWidth: 1.5, lineColor: LINK_COLOR }], margin: [0, 2, 0, 5] }
    ];
    return [{ unbreakable: true, margin: [0, 7, 0, 0], stack: [...heading, items[0]] }, ...items.slice(1)];
  };
  const names = list => (list?.length ? [{ text: list.map(loc).join(' · '), margin: [0, 0, 0, 6] }] : []);
  const list = items => (items.length ? [bullets(items, 6)] : []);

  const webUrl = `${WEB}?lang=${lang}`;
  const webLabel = WEB.replace(/^https:\/\/|\/$/g, '');
  const name = cv.profile?.name || '';
  const today = new Intl.DateTimeFormat(LABELS.locale, { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(new Date());

  const experience = (cv.experience || []).map(job => entry(
    loc(job.role),
    join([link(job.company, job.url), loc(job.place)]),
    loc(job.period),
    [
      bullets([
        ...loc(job.achievements || []).map(a => ({ text: a, bold: true })),
        ...loc(job.paragraphs || [])
      ]),
      ...detail('labels.specialties', job.specialties),
      ...detail('labels.tools', job.tools)
    ]
  ));

  const projects = (cv.projects || []).map(p => entry(
    link(loc(p.title), p.url),
    join([p.client, loc(p.location), loc(p.role)]),
    p.year,
    [...(loc(p.description) ? [{ text: loc(p.description) }] : []), ...detail('labels.tools', p.tools)]
  ));

  const education = (cv.education || []).map(e => entry(loc(e.title), [link(loc(e.school), e.url)], loc(e.period)));

  return pdfMake.createPdf({
    info: { title: `${name} · CV`, author: name },
    language: lang,
    pageSize: 'A4',
    pageMargins: [45, 34, 45, 38],
    defaultStyle: { font: 'Body', fontSize: 8.8, lineHeight: 1.14, color: '#222222' },
    footer: (page, pages) => ({
      margin: [45, 12, 45, 0],
      font: 'Mono',
      fontSize: 6.8,
      color: '#666666',
      columns: [
        { text: `${name} · ${webLabel}` },
        { text: `${LABELS.updated}: ${today} · ${page}/${pages}`, alignment: 'right' }
      ]
    }),
    content: [
      {
        columns: [
          {
            width: '*',
            stack: [
              { text: name.toUpperCase(), font: 'Display', bold: true, fontSize: 21, color: '#111111', lineHeight: 1 },
              { text: text('profile.title'), font: 'Display', fontSize: 12.5, color: '#555555', margin: [0, 2, 0, 1] },
              { text: text('profile.headline'), bold: true, color: '#333333', margin: [0, 0, 0, 5] },
              // El enlace a la propia web ya aparece destacado como CV digital
              {
                text: join([
                  text('profile.location'),
                  ...(cv.links || [])
                    .filter(l => safe(l.url) && !l.url.startsWith(new URL(WEB).origin))
                    .map(l => link(loc(l.label), l.url))
                ])
              },
              { text: [`${LABELS.digital}: `, link(webLabel, webUrl)], bold: true, margin: [0, 2, 0, 0] }
            ]
          },
          { width: 'auto', qr: webUrl, fit: 62, eccLevel: 'M' }
        ],
        columnGap: 24
      },
      { text: text('profile.summary'), fontSize: 9.4, margin: [0, 10, 0, 6] },
      ...section('sections.experience', experience),
      ...section('sections.projects', projects),
      ...section('sections.education', education),
      ...section('sections.skills', names(cv.software)),
      ...section('skills.competencies', names(cv.skills)),
      ...section('sections.certifications', list((cv.certifications || []).map(c => link(loc(c.title), c.url)))),
      ...section('sections.collabs', list((cv.collaborations || []).map(c => ({
        text: [{ text: `${c.partner}: `, bold: true }, [loc(c.project), loc(c.location)].filter(Boolean).join(', ')]
      })))),
      ...section('skills.languages', names((cv.languages?.[lang] || []).map(l => `${l.name}: ${l.level}`)))
    ]
  });
};
