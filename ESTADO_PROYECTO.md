# ESTADO DEL PROYECTO — Portfolio Web CV
**Adrian Sotolongo Rodríguez**
Actualizado: 2026-11-21 · Rama activa: `WIP` · Último commit: `e66ebd5 version 0.04`

---

## 1. Arquitectura

```
adriso94yo.github.io/
├── index.html                  ← Redirect a docs/ (GitHub Pages entry)
├── index.prototype.html        ← Prototipo inicial (no publicado, conservar)
├── serve.mjs                   ← Servidor local de desarrollo (Node ESM)
├── README.md
├── .gitignore
│
├── docs/                       ← SITIO PÚBLICO (GitHub Pages sirve esta carpeta)
│   ├── index.html              ← Shell HTML (~317 líneas, casi sin contenido duro)
│   ├── css/styles.css          ← Todos los estilos (~1191 líneas)
│   ├── js/app.js               ← Motor JS: render, i18n, spotlight, scroll (~412 líneas)
│   ├── data/cv.json            ← FUENTE ÚNICA DE VERDAD (~321 líneas)
│   ├── files/
│   │   ├── cv-en.pdf
│   │   └── cv-es.pdf
│   ├── icons/                  ← 9 SVGs personalizados (Affinity Designer)
│   │   ├── email.svg, phone.svg, location.svg
│   │   ├── linkedin.svg, github.svg, web.svg
│   │   ├── skills.svg, softwares.svg, languages.svg
│   └── images/
│       └── mep-isometric-mosaic.svg
│
└── editor/                     ← EDITOR LOCAL (nunca se publica)
    ├── index.html              (~327 líneas)
    ├── css/editor.css
    └── js/editor.js            (~785 líneas)
```

**GitHub Pages:** rama `main`, carpeta `/docs`. La rama `WIP` es de desarrollo.
**Git remoto:** `origin` → `https://github.com/adriso94yo/https-adriso94yo.github.io` (nombre heredado, con guión — es el repo correcto).

---

## 2. Tecnologías

| Capa | Tecnología |
|---|---|
| HTML | Semántico puro, sin framework |
| CSS | Custom Properties (design tokens), sin preprocesador |
| JS | Vanilla ES6+ IIFE, sin dependencias externas |
| Fuentes | Google Fonts: Space Grotesk, Inter, JetBrains Mono |
| Datos | `cv.json` — fetch en runtime, `cache: 'no-cache'` |
| Deploy | GitHub Pages (rama `main`/`docs`) |
| Iconos | SVGs propios diseñados en Affinity Designer |
| Dev server | `serve.mjs` (Node) o VS Code Live Server |

**Sin build tools, sin npm, sin bundler.** Todo es estático.

---

## 3. Funcionalidades implementadas

### UI / Visual
- [x] **Dot-matrix animado** con spotlight que sigue al cursor (CSS mask + CSS vars `--cursor-x/y`)
- [x] **Velo de difusión central** (frosted glass orgánico, sin bordes, `backdrop-filter: blur`)
- [x] **Floating dock** centrado en la parte superior (`left:50%; transform:translateX(-50%)`): ES/EN toggle, Download PDF, Contactar
- [x] **Scroll reveal** con `IntersectionObserver` (`.reveal` → `.is-visible`)
- [x] **Spotlight cards** hover con `--mouse-x/y` por tarjeta
- [x] **Marquee kinético** infinito (CSS animation, contenido duplicado para loop)
- [x] **Layout dual-track** (columna izquierda: formación/skills/certs/idiomas/colaboraciones · derecha: experiencia)
- [x] **Bento metrics grid** (07+, ISO, MEP, AUTO)
- [x] **Status badge** pulsante animado (punto verde)

### Contenido / Datos
- [x] `cv.json` como fuente única: 7 experiencias, 2 formaciones, 10 certs, 5 colaboraciones, 19 softwares, 10 skills
- [x] **Bilingüe ES/EN** completo: detección automática por `navigator.language`, persistencia en `localStorage`
- [x] PDF dinámico según idioma (`cv-en.pdf` / `cv-es.pdf`)
- [x] Pills de contacto: ubicación, teléfono, email, LinkedIn, Página Web, GitHub

### Iconos SVG
- [x] 9 SVGs propios integrados en `docs/icons/`: `email`, `phone`, `location`, `linkedin`, `web`, `github`, `skills`, `softwares`, `languages`
- [x] Limpiados (eliminados: `<?xml>`, `DOCTYPE`, `xmlns:affinity`, `xmlns:xlink`)
- [x] Colores hardcoded (`#414043`) reemplazados por `currentColor`
- [x] Círculo exterior (badge) eliminado — solo símbolo interior plano
- [x] CSS `filter` amber (`invert(72%) sepia(42%)...`) para tintado sobre `<img>`
- [x] Clases: `.icon-svg` (18px), `.icon-svg--sm` (14px, collab meta), `.section-icon-svg` (20px)
- [x] `cv.json` incluye bloque `"icons"` con rutas relativas

### Pills de contacto — orden y contenido definitivo (HTML editado manualmente, NO modificar)
Orden establecido por el usuario en `docs/index.html` líneas 97–123:
1. `location.svg` → Madrid, España *(static-pill)*
2. `phone.svg` → +34 613 087 100
3. `email.svg` → adriso94yo@gmail.com
4. `linkedin.svg` → LinkedIn
5. `web.svg` → Página Web (`id="contact-github"` #1, enlaza a adriso94yo.github.io)
6. `github.svg` → GitHub (`id="contact-github"` #2, enlaza a github.com/adriso94yo)

> ⚠️ Ambas pills de web/github comparten `id="contact-github"`. Funciona visualmente; el JS solo actualiza el `href` del primero. No rompe nada. El usuario lo acepta así.

### Editor local
- [x] Editor funcional en `editor/` con formularios para editar `cv.json`
- [ ] **Pendiente:** campos de configuración de rutas de iconos con preview en vivo

---

## 4. Paleta de diseño (design tokens)

```css
--bg-deep:        #090a0c   /* obsidiana */
--bg-surface:     #121317   /* tarjetas */
--accent-amber:   #d99f44   /* acento principal */
--accent-sage:    #889e88   /* acento secundario */
--text-main:      #f4f4f6
--text-body:      #a1a1aa
--font-display:   'Space Grotesk'
--font-body:      'Inter'
--font-mono:      'JetBrains Mono'
```

Estética referencia: **Isabel Moranta / Awwwards dark cinematic**.

---

## 5. Bugs y problemas pendientes

### 🔴 Crítico
*(ninguno en este momento)*

### 🟡 Medio
- **`id="contact-github"` duplicado** (líneas 115 y 119): las pills "Página Web" y "GitHub" comparten el mismo id. El usuario lo conoce y lo acepta — no modificar.
- **Bug `data-i18n` + icons en headers de sección** — `app.js` usa `el.textContent` para actualizar textos `[data-i18n]`, lo que machaca cualquier `<img>` hijo del elemento. Las secciones 02/04 del HTML actual **no tienen `<img>` dentro del `<h3>`** (el usuario los quitó en su edición manual), por lo que este bug ya no afecta visualmente. Si en el futuro se quieren reinsertar iconos dentro de headings con `data-i18n`, habrá que cambiar `textContent` por `innerHTML` en `app.js` (con precaución XSS).
- **`cv.json` → bloque `"icons"`** declara `"portfolio"` pero el HTML usa `web.svg` para "Página Web". Desincronización de nombres — cosmética, no afecta al render.

### 🟢 Menor
- `index.prototype.html` y `serve.mjs` en la raíz: sin uso activo.
- `EN - Curriculum Vitae...pdf` en la raíz: copia antigua, no se sirve.
- `editor/` sin protección de acceso (no publicar en `main` accidentalmente).

---

## 6. Estado Git

| Elemento | Estado |
|---|---|
| Rama activa | `WIP` |
| Rama publicada | `main` (GitHub Pages) |
| Cambios sin commitear | Ninguno (working tree limpio) |
| Commits sin pushear a origin/WIP | Ninguno |
| Sincronización main ↔ WIP | **WIP está adelantado** — los cambios de las sesiones de desarrollo NO se han mergeado a `main`. La web publicada en GitHub Pages puede estar desactualizada. |

> Para publicar: `git checkout main → git merge WIP → git push origin main`

---

## 7. Próximos pasos (prioridad)

1. **Verificar iconos en navegador** — confirmar que el fix del círculo exterior fue exitoso y los iconos se ven limpios en las pills.
2. **Corregir bug `data-i18n` + icons en headers** — los `<img>` dentro de `<h3 data-i18n>` se borran al cambiar idioma. Opciones: mover los iconos fuera del `<h3>` (en un wrapper), o no usar `textContent` sino `innerHTML` en app.js (con precaución XSS).
3. **Corregir `id` duplicado** `contact-github` en `index.html`.
4. **Sincronizar nombres** `portfolio.svg` vs `web.svg` en cv.json e index.html.
5. **Implementar editor de iconos** — inputs con preview en vivo para configurar rutas SVG desde el editor.
6. **Merge WIP → main** y push para actualizar GitHub Pages cuando el usuario confirme que todo está listo.
7. **(Opcional)** Eliminar archivos huérfanos de la raíz (`index.prototype.html`, PDF antiguo).
