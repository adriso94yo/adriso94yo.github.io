/**
 * Lee la página "CV y Portafolio" de Notion y actualiza docs/data/cv.json.
 * Solo se exportan las filas con la casilla "Mostrar en web" marcada.
 *
 * Uso: NOTION_TOKEN=... node scripts/sync-notion.mjs
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';

const TOKEN = process.env.NOTION_TOKEN;
const API = process.env.NOTION_API_URL || 'https://api.notion.com/v1';
const DOCS = new URL('../docs/', import.meta.url);
const CV_FILE = new URL('data/cv.json', DOCS);
const IMAGES_PATH = 'images/projects/';

// Identificadores de las tablas de Notion.
const TABLES = {
  texts: '4482d79c-0ff9-81ee-b2ed-000b08ef8db5',
  links: '4482d79c-0ff9-81f3-b51b-000b34080c31',
  experience: '4482d79c-0ff9-8110-8d0c-000b7922589e',
  projects: '4482d79c-0ff9-8131-ab85-000b9823bf2a',
  collaborations: '4482d79c-0ff9-815e-9e71-000b435a9bd8',
  education: '4482d79c-0ff9-8161-862a-000b830fcf17',
  certifications: '4482d79c-0ff9-81ed-8e40-000b6d3243ff',
  skills: '4482d79c-0ff9-8186-b9b0-000b7e464c0b',
  languages: '4482d79c-0ff9-815c-ba4a-000bac6799f1'
};

const CONTACT_TYPES = ['Contacto', 'Red o perfil', 'Portafolio'];
const IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif'
};

function readProperty(prop) {
  switch (prop.type) {
    case 'title':
    case 'rich_text':
      return prop[prop.type].map(t => t.plain_text).join('').trim();
    case 'select':
      return prop.select?.name ?? '';
    case 'url':
      return prop.url ?? '';
    case 'number':
    case 'checkbox':
    case 'files':
      return prop[prop.type];
    default:
      return '';
  }
}

async function queryTable(name) {
  const rows = [];
  let cursor;
  do {
    const res = await fetch(`${API}/data_sources/${TABLES[name]}/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Notion-Version': '2025-09-03',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filter: { property: 'Mostrar en web', checkbox: { equals: true } },
        page_size: 100,
        start_cursor: cursor
      })
    });
    if (!res.ok) {
      throw new Error(`Notion respondió ${res.status} al leer la tabla "${name}": ${await res.text()}`);
    }
    const data = await res.json();
    for (const page of data.results) {
      const row = { id: page.id };
      for (const [key, prop] of Object.entries(page.properties)) row[key] = readProperty(prop);
      rows.push(row);
    }
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);

  return rows.sort((a, b) => (a.Orden ?? Infinity) - (b.Orden ?? Infinity) || 0);
}

const bilingual = (row, name) => ({ en: row[`${name} (EN)`], es: row[`${name} (ES)`] });
// Columnas en inglés con una columna "(ES)" opcional, o al revés. Si falta la traducción, se usa el original.
const withSpanish = (row, name) => ({ en: row[name], es: row[`${name} (ES)`] || row[name] });
const withEnglish = (row, name) => ({ en: row[`${name} (EN)`] || row[name], es: row[name] });
const paragraphs = text => text.split('\n').map(p => p.trim()).filter(Boolean);
const bilingualList = (row, name) => {
  const en = paragraphs(row[`${name} (EN)`] ?? '');
  const es = paragraphs(row[`${name} (ES)`] ?? '');
  return { en: en.length ? en : es, es: es.length ? es : en };
};

// Los enlaces de archivos de Notion caducan en una hora, así que las imágenes se copian al repositorio.
async function saveImage(file, existing, used) {
  if (file.type === 'external') return file.external.url;

  const hash = createHash('sha256').update(new URL(file.file.url).pathname).digest('hex').slice(0, 16);
  let name = existing.find(f => f.startsWith(`${hash}.`));
  if (!name) {
    const res = await fetch(file.file.url);
    if (!res.ok) throw new Error(`No se pudo descargar la imagen "${file.name}" (${res.status})`);
    const ext = IMAGE_TYPES[res.headers.get('content-type')?.split(';')[0]];
    if (!ext) {
      console.warn(`Se omite "${file.name}": no es una imagen compatible.`);
      return null;
    }
    name = `${hash}.${ext}`;
    await mkdir(new URL(IMAGES_PATH, DOCS), { recursive: true });
    await writeFile(new URL(IMAGES_PATH + name, DOCS), Buffer.from(await res.arrayBuffer()));
  }
  used.add(name);
  return IMAGES_PATH + name;
}

async function buildProjects(rows) {
  const existing = await readdir(new URL(IMAGES_PATH, DOCS)).catch(() => []);
  const used = new Set();
  const projects = [];
  for (const row of rows) {
    const images = [];
    for (const file of row['Imágenes']) {
      const image = await saveImage(file, existing, used);
      if (image) images.push(image);
    }
    projects.push({
      id: row.id,
      title: bilingual(row, 'Proyecto'),
      type: row.Tipo,
      client: row['Cliente o empresa'],
      location: withEnglish(row, 'Lugar'),
      year: row['Año'],
      role: bilingual(row, 'Mi papel'),
      description: bilingual(row, 'Descripción'),
      tools: row.Herramientas,
      url: row.Enlace,
      images
    });
  }
  const unused = existing.filter(name => !used.has(name));
  return { projects, unused };
}

async function main() {
  if (!TOKEN) throw new Error('Falta la variable NOTION_TOKEN.');

  const current = JSON.parse((await readFile(CV_FILE, 'utf8')).replace(/^\uFEFF/, ''));
  const rows = {};
  for (const name of Object.keys(TABLES)) rows[name] = await queryTable(name);

  const texts = {};
  for (const row of rows.texts) {
    if (row['Clave web']) texts[row['Clave web']] = { en: row.English, es: row['Español'] };
  }
  if (!texts['profile.name']?.es || !rows.experience.length) {
    throw new Error('Notion no devolvió el nombre o la experiencia. No se cambia la web.');
  }

  const links = rows.links
    .filter(row => row.Enlace && CONTACT_TYPES.includes(row.Tipo))
    .map(row => ({
      label: row['Texto visible'] ? withEnglish(row, 'Texto visible') : row.Nombre,
      url: row.Enlace
    }));
  const linkStarting = prefix => links.find(l => l.url.startsWith(prefix));
  const namesOf = type => rows.skills
    .filter(row => row.Tipo === type)
    .map(row => withSpanish(row, 'Nombre'));
  const { projects, unused } = await buildProjects(rows.projects);

  const cv = {
    profile: {
      name: texts['profile.name'].es,
      title: texts['profile.title'],
      headline: texts['profile.headline'],
      summary: texts['profile.summary'],
      email: linkStarting('mailto:')?.url.slice('mailto:'.length) ?? '',
      phone: linkStarting('tel:')?.label.es ?? '',
      location: texts['profile.location']?.en ?? '',
      linkedin: links.find(l => l.url.includes('linkedin.com/'))?.url ?? '',
      linkedinHandle: current.profile.linkedinHandle,
      github: linkStarting('https://github.com/')?.url ?? '',
      portfolio: current.profile.portfolio
    },
    texts,
    marquee: rows.texts
      .filter(row => row['Sección'] === 'Cinta')
      .map(row => ({ en: row.English, es: row['Español'] })),
    links,
    files: current.files,
    skills: namesOf('Competencia'),
    software: namesOf('Software'),
    languages: {
      en: rows.languages.map(row => ({ name: row['Idioma (EN)'], level: row['Nivel (EN)'] })),
      es: rows.languages.map(row => ({ name: row['Idioma (ES)'], level: row['Nivel (ES)'] }))
    },
    experience: rows.experience.map(row => ({
      id: row['ID web'] || row.id,
      company: row.Empresa,
      url: row['Web de la empresa'],
      role: bilingual(row, 'Puesto'),
      place: withSpanish(row, 'Lugar'),
      period: bilingual(row, 'Periodo'),
      current: row.Actual,
      paragraphs: {
        en: paragraphs(row['Descripción (EN)']),
        es: paragraphs(row['Descripción (ES)'])
      },
      achievements: bilingualList(row, 'Logros'),
      specialties: row.Especialidades,
      tools: row.Herramientas
    })),
    education: rows.education.map(row => ({
      id: row['ID web'] || row.id,
      title: bilingual(row, 'Título'),
      school: withSpanish(row, 'Centro'),
      url: row['Web del centro'],
      period: bilingual(row, 'Periodo')
    })),
    certifications: rows.certifications.map(row => ({
      title: withSpanish(row, 'Certificación'),
      url: row.Enlace
    })),
    collaborations: rows.collaborations.map(row => ({
      partner: row.Empresa,
      project: withSpanish(row, 'Proyecto'),
      location: withSpanish(row, 'Lugar')
    })),
    projects,
    icons: current.icons
  };

  await writeFile(CV_FILE, JSON.stringify(cv, null, 2) + '\n');
  for (const name of unused) await rm(new URL(IMAGES_PATH + name, DOCS));
  console.log(Object.entries(rows).map(([name, list]) => `${name}: ${list.length}`).join('\n'));
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
