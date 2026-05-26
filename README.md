# Image Optimizer Pro

Aplicación de escritorio (macOS y Windows) para optimizar imágenes destinadas a la web. Convierte y comprime fotografías, capturas y gráficos a **WebP**, **AVIF**, **JPEG** o **PNG** sin perder calidad visible — todo de forma **100 % local**, sin subir nada a internet.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows-lightgrey.svg)
![Electron](https://img.shields.io/badge/electron-31-47848F.svg)
![React](https://img.shields.io/badge/react-18-61DAFB.svg)
![TypeScript](https://img.shields.io/badge/typescript-5-3178C6.svg)

---

## Tabla de contenidos

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Requisitos previos](#requisitos-previos)
- [Instalación](#instalación)
- [Desarrollo](#desarrollo)
- [Empaquetado](#empaquetado)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo funciona](#cómo-funciona)
- [Atajos de teclado](#atajos-de-teclado)
- [Formatos soportados](#formatos-soportados)
- [Privacidad](#privacidad)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Licencia](#licencia)
- [Autor](#autor)

---

## Características

### Dos modos de trabajo
- **Modo Lote** — Selecciona una carpeta completa. La app escanea recursivamente todas las imágenes soportadas, las muestra en un grid con thumbnails y las optimiza en paralelo con la configuración elegida.
- **Modo Individual** — Arrastra una imagen (o haz clic para seleccionarla), ajusta los parámetros y compara el original con el resultado optimizado mediante un slider interactivo *before/after*.

### Optimización profesional con Sharp
- Encoders nativos: **MozJPEG**, **WebP** (effort 6), **AVIF** (con escalado de calidad apropiado), **PNG paletizado**.
- Resize con algoritmo **Lanczos3** y `withoutEnlargement: true` (nunca hace upscale).
- Flatten automático del canal alpha al convertir a JPEG (con advertencia visual).
- Eliminación opcional de metadatos EXIF (privacidad + ahorro).

### Presets predefinidos
- **Anchos**: Thumbnail (300px), Mobile (640px), Tablet (1024px), Desktop (1920px), Retina/2K (2560px), 4K (3840px), Sin resize, o personalizado.
- **Calidades**: Máxima (95), Alta (85, recomendado), Media (75), Agresiva (60).
- **Perfiles guardables**: Blog Posts, E-commerce, Redes Sociales, Email Marketing, o crea los tuyos.

### Reporte detallado
- 5 *stat cards* con totales: imágenes procesadas, peso original, peso optimizado, ahorro total y tiempo de procesamiento.
- Gráfico de barras con el **Top 10** de imágenes con mayor ahorro.
- Gráfico de pie con la **distribución de formatos** de salida.
- Tabla ordenable y filtrable por formato y estado, con filas coloreadas según porcentaje de ahorro.
- **Exportación a CSV** del reporte completo.
- Botón para abrir la carpeta de destino en el explorador del sistema.

### Otras funcionalidades
- **Dark / Light / System mode** con persistencia de la preferencia.
- **Historial** de las últimas 50 sesiones con ahorro acumulado.
- **Persistencia** de configuración, perfiles y tamaño/posición de ventana (`electron-store`).
- **Procesamiento concurrente** limitado (`p-limit`, 4 workers) con cancelación en cualquier momento.
- **Progreso en tiempo real** con throttling: imágenes/segundo, tiempo restante estimado, archivo actual.

---

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| Runtime | Electron 31 (Chromium + Node 20) |
| Lenguaje | TypeScript 5 |
| UI | React 18 + Tailwind CSS 3 |
| Estado | Zustand |
| Iconos | Lucide React |
| Gráficos | Recharts |
| Procesamiento de imágenes | Sharp (libvips) |
| Persistencia | electron-store |
| Concurrencia | p-limit |
| Build | electron-vite + Vite 5 |
| Empaquetado | electron-builder |

---

## Requisitos previos

- **Node.js 20+** y **npm 10+**
- macOS 10.15+ o Windows 10+
- (Solo Linux para desarrollo) dependencias nativas de libvips

---

## Instalación

```bash
git clone https://github.com/eljulius07/image-optimizer.git
cd image-optimizer
npm install
```

El `postinstall` ejecuta automáticamente `electron-builder install-app-deps` para compilar los *bindings* nativos de Sharp contra la versión correcta de Electron.

---

## Desarrollo

```bash
npm run dev
```

Levanta el servidor de desarrollo con **HMR** (Hot Module Replacement) en el renderer y *live reload* en el proceso main. La ventana de DevTools se abre automáticamente en modo *detach*.

### Type-check

```bash
npm run typecheck       # main + renderer
npm run typecheck:node  # solo proceso main / preload
npm run typecheck:web   # solo renderer
```

### Build de producción (sin empaquetar)

```bash
npm run build
npm run start   # ejecuta el build de producción
```

---

## Empaquetado

Genera instaladores listos para distribuir:

```bash
npm run package:mac    # .dmg universal (Intel + Apple Silicon)
npm run package:win    # .exe (NSIS) x64
npm run package:all    # ambos en una pasada
```

Los artefactos se generan en `release/<versión>/`.

> **Sharp en builds multiplataforma.** Sharp incluye binarios nativos (libvips) distintos por plataforma, y `npm install` solo baja el del sistema donde compilas. Por eso `package:win` y `package:all` ejecutan automáticamente `scripts/fetch-sharp-binaries.mjs`, que descarga el paquete `@img/sharp-win32-x64` y lo coloca en `node_modules` sin tocar los binarios de macOS. Sin este paso, un `.exe` generado en un Mac falla al arrancar en Windows con `Could not load the "sharp" module using the win32-x64 runtime`.

### Firma de código

- **macOS**: requiere una cuenta de Apple Developer. Define las variables de entorno `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` y `APPLE_TEAM_ID` antes de empaquetar.
- **Windows**: define `CSC_LINK` y `CSC_KEY_PASSWORD` con tu certificado *code-signing*.

---

## Estructura del proyecto

```
src/
├── main/                       # Proceso principal de Electron
│   ├── index.ts                # Entry: ventana, menús, ciclo de vida
│   ├── ipc-handlers.ts         # Handlers IPC (dialog, scan, optimize, profiles, history)
│   ├── optimizer.ts            # Pipeline Sharp + resolución de formato/calidad
│   ├── file-scanner.ts         # Escaneo recursivo + generación de thumbnails
│   └── store.ts                # electron-store (settings, perfiles, historial)
├── preload/
│   └── index.ts                # contextBridge → window.api tipado
├── renderer/                   # Aplicación React
│   ├── index.html
│   └── src/
│       ├── App.tsx             # Layout principal + tema + atajos globales
│       ├── components/
│       │   ├── BatchMode/      # FolderSelector, ImageGrid, BatchProgress
│       │   ├── SingleMode/     # DropZone
│       │   ├── Layout/         # Sidebar, Header
│       │   ├── Settings/       # OptimizationSettings (compartido)
│       │   └── Shared/         # ProgressBar, BeforeAfterSlider, StatCard, FormatBadge
│       ├── views/              # 7 vistas: Home, Batch, Single, Report, Profiles, History, Settings
│       ├── stores/appStore.ts  # Estado global (Zustand)
│       ├── utils/              # format, cn, path
│       └── styles.css          # Tailwind base + utilidades custom
└── shared/                     # Código compartido main ↔ renderer
    ├── types.ts                # ImageFile, OptimizationConfig, Result, Report, Profile
    ├── constants.ts            # Presets, perfiles built-in, defaults
    └── ipc-channels.ts         # Canales IPC tipados
```

Configuración:

```
electron.vite.config.ts         # Build config para los 3 entry points
electron-builder.yml (en package.json)  # Configuración de empaquetado
tailwind.config.mjs             # Tema (colors, animations, fonts)
tsconfig.{node,web}.json        # Proyectos TS separados (Node vs DOM)
```

---

## Cómo funciona

### Arquitectura general

```
┌─────────────────┐   IPC    ┌──────────────────┐   Sharp   ┌─────────────┐
│  Renderer       │◄────────►│  Main process    │──────────►│  libvips    │
│  (React + DOM)  │ events   │  (Node + Sharp)  │           │  (nativo)   │
└─────────────────┘          └──────────────────┘           └─────────────┘
        ▲                            │
        │ contextBridge              │  electron-store
        ▼                            ▼
┌─────────────────┐          ┌──────────────────┐
│  window.api     │          │  ~/Library/...   │
│  (preload)      │          │  config.json     │
└─────────────────┘          └──────────────────┘
```

### Seguridad

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: false` (Sharp requiere FS).
- Toda la API expuesta al renderer pasa por **contextBridge** en `src/preload/index.ts` — no hay acceso directo a Node.
- Las rutas de archivo recibidas vía IPC se validan antes de ser usadas por Sharp.
- CSP estricta en el HTML del renderer.
- Los enlaces externos (`window.open`, `<a target="_blank">`) se interceptan con `setWindowOpenHandler` y se abren en el navegador del sistema.

### Optimización (resumen del pipeline)

1. **Resize** (si la imagen excede el ancho máximo): Lanczos3, sin upscale, mantiene aspect ratio.
2. **Orientación EXIF**: aplica `.rotate()` antes de strip metadata para honrar la orientación física.
3. **Flatten alpha**: si convierte a JPEG y la imagen tiene canal alpha, lo aplana sobre fondo blanco.
4. **Encode** por formato:
   - **JPEG**: `mozjpeg: true`, `trellisQuantisation`, `overshootDeringing`, `optimiseScans`.
   - **WebP**: `effort: 6`, `smartSubsample`.
   - **AVIF**: `effort: 5`, calidad escalada (×0.75) para equivalencia visual con JPEG.
   - **PNG**: `compressionLevel: 9`, `palette: true`, `effort: 10`.

---

## Atajos de teclado

| Acción | Atajo |
| --- | --- |
| Abrir carpeta (modo lote) | `Cmd / Ctrl` + `O` |
| Modo individual (drag & drop) | `Cmd / Ctrl` + `D` |
| Cancelar diálogo | `Esc` |

---

## Formatos soportados

| Entrada | Salida |
| --- | --- |
| JPG / JPEG | JPEG (MozJPEG) |
| PNG | PNG (paletizado) |
| WebP | WebP |
| AVIF | AVIF |
| GIF | (mismo formato) |
| TIFF / TIF | (re-encode) |
| BMP | (re-encode) |
| SVG | (pasada *as-is* — futura integración con SVGO) |

El selector "Mantener formato original" detecta el formato de entrada y lo conserva. Las otras opciones convierten todas las imágenes al formato elegido.

---

## Privacidad

- **100 % local**: las imágenes nunca salen de tu computadora. Ninguna llamada saliente a internet.
- **Strip EXIF por defecto**: se eliminan datos de cámara, ubicación GPS y otros metadatos.
- La persistencia (electron-store) vive en el directorio estándar del sistema:
  - macOS: `~/Library/Application Support/image-optimizer-pro/`
  - Windows: `%APPDATA%/image-optimizer-pro/`

---

## Troubleshooting

### En macOS la app no arranca con `npm run dev` y muestra `TypeError: Cannot read properties of undefined (reading 'isPackaged')`

Tu shell tiene la variable de entorno `ELECTRON_RUN_AS_NODE=1`, lo que fuerza a Electron a ejecutarse como Node puro (sin la API de `app`, `BrowserWindow`, etc.). Los scripts npm de este proyecto ya la neutralizan internamente, pero si lanzas el binario manualmente:

```bash
unset ELECTRON_RUN_AS_NODE
./node_modules/.bin/electron .
```

### Sharp no carga tras `npm install`

```bash
npm rebuild sharp
# o:
npx electron-builder install-app-deps
```

### El instalador `.dmg` no se firma

Verifica las variables `CSC_LINK`, `CSC_KEY_PASSWORD`, etc. Sin ellas, electron-builder genera un build sin firmar (válido para uso personal pero macOS lo marcará como "developer no identificado").

---

## Roadmap

Funcionalidades planeadas (orden no estricto):

- [ ] Generación automática de set responsive + snippet `<picture>` con `srcset`
- [ ] *Watch mode* para vigilar carpetas y optimizar automáticamente
- [ ] Detección inteligente del formato óptimo por imagen (fotografía vs gráfico vs ícono)
- [ ] Estimación de impacto en performance web (ahorro de bandwidth, mejora de LCP estimado)
- [ ] Optimización de SVG con SVGO
- [ ] Integración con el portapapeles (pegar imagen con `Cmd/Ctrl + V`)
- [ ] Auto-updater con `electron-updater`
- [ ] Localización (al menos EN/ES)

¿Te interesa contribuir alguna? Abre un issue antes de mandar PR para alinear el alcance.

---

## Licencia

Distribuido bajo licencia **MIT**. Consulta el archivo `LICENSE` para más detalles.

---

## Autor

[@eljulius07](https://github.com/eljulius07)
