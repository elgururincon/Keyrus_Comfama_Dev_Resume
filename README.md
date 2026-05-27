# Keyrus × Comfama — Catálogo de desarrollos

Sitio estático interactivo que resume todos los desarrollos de la solución
**Y9V636NKY · Keyrus-Comfama1** construida sobre **SAP Cloud Application Studio**
para **SAP Cloud for Customer (C4C)**.

## Contenido

```
.
├── index.html          # Página única — UI completa
├── netlify.toml        # Config (headers de seguridad + cache)
├── assets/
│   ├── style.css       # Editorial-tech: navy + parchment + gold
│   ├── app.js          # Renderiza el catálogo y maneja filtros/scroll
│   └── data.js         # CATÁLOGO COMPLETO de desarrollos (editar aquí)
└── README.md
```

Toda la información que muestra el sitio vive en `assets/data.js`.
Para añadir un nuevo desarrollo, editar el array correspondiente
(`CUSTOM_BOS`, `XBO_EXTENSIONS`, `ABSL_SCRIPTS`, `COMM_SCENARIOS`,
`EMBEDDED_COMPONENTS`, `CODELISTS`, `DATA_SOURCES`, `UI_CHANGES_SUMMARY`)
y recargar.

## Cómo desplegarlo en Netlify

### Opción 1 · Drag &amp; drop (1 minuto)

1. Entrar a https://app.netlify.com/drop
2. Arrastrar la carpeta completa `netlify-site/` a la zona de drop.
3. Listo — Netlify devuelve una URL `https://<algo>.netlify.app`.

### Opción 2 · Conectar repo Git

1. Subir el contenido de esta carpeta a un repo (GitHub/GitLab/Bitbucket).
2. En Netlify → *Add new site* → *Import an existing project*.
3. Build command: *(en blanco)* · Publish directory: `.`
4. Deploy.

### Opción 3 · CLI

```bash
npm i -g netlify-cli
cd netlify-site
netlify deploy --prod --dir .
```

## Pruebas locales

Cualquier servidor estático funciona. Las opciones más simples:

```bash
# Python 3
python3 -m http.server 8000

# Node
npx serve .
```

Abrir http://localhost:8000

## Stack &amp; decisiones

- **Sin framework, sin build step.** HTML + CSS + JS vanilla. Carga rápido,
  se mantiene fácil y se despliega en cualquier estático.
- **Editorial-tech aesthetic.** Tipografías Fraunces (display serif) +
  Inter Tight (body) + JetBrains Mono (técnico). Paleta navy + parchment + gold.
- **Diagrama de arquitectura inline SVG** — escalable, sin dependencias.
- **Filtros + scrollspy** — UX clara para audiencia mixta (técnica + ejecutiva).

## Fuente original

El catálogo se construyó analizando el paquete `Y9V636NKY__V34_Keyrus-Comfama1_.zip`
(versión 100 · patch 0034 · compilador 1302_FP15).
