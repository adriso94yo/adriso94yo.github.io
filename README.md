# CV Online Bilingüe & Editor Local · Adrian Sotolongo Rodríguez

Sitio web profesional y portafolio bilingüe (Español / Inglés) para **GitHub Pages**, con los datos gestionados desde Notion.

---

## 🏛 Arquitectura del Proyecto

```text
adriso94yo.github.io/
├── docs/                   # Única carpeta servida públicamente por GitHub Pages
│   ├── index.html          # Web pública moderna, bilingüe y responsive
│   ├── css/
│   │   └── styles.css      # Estilos web
│   ├── js/
│   │   ├── app.js          # Renderizado dinámico y selector ES/EN
│   │   └── cv-pdf.js       # Creación del CV en PDF al pulsar el botón
│   ├── data/
│   │   └── cv.json         # Fuente única de datos (bilingüe)
│   ├── files/              # PDF antiguos, que la web ya no usa
│   ├── fonts/, vendor/     # Fuentes y librería del PDF
│   └── images/             # Fotografías y capturas de proyectos
│
├── editor/                 # Aplicación local del propietario (NO publicada en la web)
│   ├── index.html          # Interfaz del panel de control
│   ├── css/
│   │   └── editor.css      # Estilos del editor (tema oscuro de productividad)
│   └── js/
│       └── editor.js       # File System Access API, formularios y validación
│
├── serve.mjs               # Servidor local ligero (Node.js sin dependencias)
└── README.md               # Esta guía
```

---

## 🔄 Datos desde Notion

La información de la web se edita en la página de Notion **CV y Portafolio · Adrian Sotolongo Rodríguez**. Cada 8 horas (00:00, 08:00 y 16:00, hora de Madrid), el flujo `.github/workflows/sync-notion.yml` lee esa página, actualiza `docs/data/cv.json` y publica la web si algo ha cambiado. Solo se publican las filas con la casilla **Mostrar en web** marcada.

**Activarlo (una sola vez):**
1. Crea una conexión interna en <https://app.notion.com/developers/connections>, con permiso de solo lectura de contenido.
2. En la página de Notion, abre **••• → Connections → Add connection** y elige esa conexión.
3. Copia el token de la conexión en GitHub, en **Settings → Secrets and variables → Actions → New repository secret**, con el nombre `NOTION_TOKEN`.

**Actualizar al momento:** en la pestaña **Actions**, abre *Actualizar la web desde Notion* y pulsa **Run workflow**.

- Los cambios hechos en `cv.json` a mano o con el editor local se pierden en la siguiente actualización. Haz los cambios en Notion.
- No cambies los nombres de las columnas de Notion ni los valores de **Clave web**.
- Cada texto tiene una columna por idioma. Si falta la traducción, la web muestra el texto en el otro idioma.
- GitHub puede pausar las actualizaciones automáticas si el repositorio pasa 60 días sin actividad. Se reactivan en la pestaña **Actions**.

---

## 🚀 Cómo abrir y probar en local

El editor local utiliza la **File System Access API** del navegador (Chrome / Edge), por lo que debe abrirse bajo un servidor local (`http://localhost` o `http://127.0.0.1`):

### Opción A: Con la extensión Live Server de VS Code (Recomendada)
1. Abre esta carpeta en **VS Code**.
2. Si tienes la extensión **Live Server**, haz clic derecho en `docs/index.html` o `editor/index.html` y elige **Open with Live Server**.
3. Navega a:
   - **Web pública:** `http://127.0.0.1:5500/docs/`
   - **Editor local:** `http://127.0.0.1:5500/editor/`

### Opción B: Con Node.js
En la terminal de VS Code ejecuta:
```sh
node serve.mjs
```
Abre en tu navegador:
- **Web pública:** `http://127.0.0.1:8000/docs/`
- **Editor local:** `http://127.0.0.1:8000/editor/`

### Opción C: Con Python
```sh
python -m http.server 8000 --bind 127.0.0.1
```

---

## ✍️ Cómo usar el Editor Local

1. Abre `http://127.0.0.1:8000/editor/` (o el puerto de Live Server) en **Google Chrome** o **Microsoft Edge**.
2. Si el servidor local está activo, los datos actuales de `docs/data/cv.json` se precargarán automáticamente.
3. Si lo prefieres, pulsa **📂 Abrir cv.json** y selecciona tu archivo `docs/data/cv.json`.
4. Edita cualquiera de las secciones en las pestañas laterales:
   - **Perfil y Contacto:** Nombres, titulares bilingües, resumen bio, enlaces y rutas de PDF.
   - **Experiencia Laboral:** Añade nuevos puestos, reordénalos con ▲/▼, edita descripciones bilingües y herramientas.
   - **Colaboraciones Clave:** Fichas de infraestructuras críticas (Data Centers, Hospitales, etc.).
   - **Formación Académica:** Titulaciones y lista de certificaciones oficiales.
   - **Software y Competencias:** Lista de software BIM/CAD y competencias profesionales separadas por comas.
   - **Idiomas:** Niveles y descripciones en ambos idiomas.
   - **Visor JSON:** Vista previa en tiempo real del JSON con formateador y botón de copiar.
5. Pulsa **💾 Guardar en disco** (o presiona `Ctrl + S`). Concede permiso de escritura la primera vez que el navegador lo solicite. Los cambios se guardarán directamente en `docs/data/cv.json`.

---

## 📄 Exportación a PDF

El botón **Descargar PDF** crea el CV en el navegador en el momento de pulsarlo, en el idioma elegido y con los datos publicados en `cv.json`. El resultado tiene texto seleccionable, todos los enlaces activos y un enlace y un QR al CV digital.

- El diseño está en `docs/js/cv-pdf.js`. Usa [pdfmake](https://pdfmake.org) 0.3.17 (`docs/vendor/`) y las fuentes de la web (`docs/fonts/`), que solo se cargan al pulsar el botón.
- Las columnas **Logros (ES)** y **Logros (EN)** de la tabla Experiencia de Notion admiten un logro por línea. Salen al principio de cada puesto en la web y en el PDF.
- Un cambio en Notion llega al PDF cuando llega a la web: con la siguiente lectura o con **Run workflow**.
- Si cambia la dirección de la web, hay que actualizar `WEB` en `docs/js/cv-pdf.js`.

---

## 🌐 Publicación en GitHub Pages

Dado que la web no necesita backend:

1. **Configurar GitHub Pages:**
   - En tu repositorio de GitHub, entra en **Settings → Pages**.
   - En **Source**, selecciona **Deploy from a branch**.
   - En **Branch**, selecciona tu rama (`main` o `WIP`) y la carpeta **/docs**.
   - Pulsa **Save**.
   
2. **Publicar cambios:**
   Cada vez que guardes cambios con el editor local, abre la terminal o el panel de Control de Código de VS Code:
   ```sh
   git add docs/data/cv.json
   git commit -m "Actualizar datos del CV"
   git push
   ```
   En unos segundos, GitHub Pages actualizará tu sitio web en:  
   `https://adriso94yo.github.io/`

---

## 🔒 Privacidad y Seguridad
- La carpeta `editor/` **no** es servida por GitHub Pages porque la fuente de publicación está fijada estrictamente en `/docs`.
- Si el repositorio de GitHub es público, recuerda no incluir en `cv.json` datos sensibles o credenciales privadas.
