# AGENTS.md — cómo trabajar en este repo

Instrucciones para agentes que modifiquen este código. Complemento del [README](README.md), que explica qué es el proyecto y cómo levantarlo.

## Antes de dar algo por terminado

```bash
npm run verify
```

Encadena oxlint, `tsc -b`, la verificación de capas y los tests. Si el cambio toca algo que una persona ve o recorre en el navegador, además:

```bash
npm run test:e2e
```

Playwright contra el build de producción. Un flujo nuevo (una pantalla, una ruta, un diálogo que guarda algo) lleva su escenario en `e2e/`, con datos sembrados desde `e2e/fixtures.ts` y nunca con el código de la app.

## Las cinco cosas que no hay que romper

**1. El CV no sale de la máquina del usuario.** No hay backend, no hay analítica, no hay `fetch` a ningún lado. Si una tarea parece necesitar una llamada de red, la respuesta por defecto es que no, y si de verdad hace falta se avisa en pantalla **antes** de mandar nada.

**2. El PDF tiene texto de verdad.** Se genera con `@react-pdf/renderer`. Nunca `html2canvas`, `jsPDF` ni ninguna variante que rasterice: eso produce un PDF que por dentro es una imagen, que es el defecto que este producto existe para corregir.

**3. El filtrado de campos prohibidos ocurre en un solo lugar.** `applyProfile()` en `domain/market/marketProfile.ts`. Una plantilla **nunca** pregunta si un campo está permitido: recibe el CV ya filtrado. Si ves un `if (profile.fields...)` dentro de `templates/`, eso es el bug.

**4. Un hallazgo sin acción no se muestra.** Toda regla de `domain/analysis` devuelve qué está mal **y qué hacer**. Un diagnóstico que solo señala no sirve.

**5. Lo guardado se migra, nunca se invalida.** Lo que la app guarda en el navegador es la única copia del CV de alguien. Si cambiás su forma (`librarySchema` en `domain/resume/storage.ts`), subí `LIBRARY_VERSION` y agregá el paso en `upgradeLibrary`: un `schemaVersion` que ya no valida manda el CV de todos a la copia de ilegibles en el próximo deploy. `storage.test.ts` tiene documentos de cada versión anterior y un control que comprueba que el esquema actual solo los rechaza; sumá el nuevo formato ahí.

## La regla de capas

```
screens  ->  templates  ->  domain  ->  shared  ->  assets
screens  ---------------->  domain
```

Un sentido, nunca al revés. `shared/` no importa nada de `domain/`.

Dentro de `domain/`, **`domain/resume` es el contrato**: el esquema del CV, del que dependen todos los demás (`market`, `analysis`, `letter`, `posting`, `translate`, `generate`). El único otro cruce es `analysis -> market`, porque las reglas se juzgan contra un perfil de mercado. Fuera de eso las carpetas de `domain/` no se importan entre sí, y `resume` no importa de ninguna: si una necesita algo de otra, ese algo sube a `shared/` o lo orquesta la pantalla.

`npm run check:layers` lo verifica y **se autoverifica primero**: `--self-test` escribe un archivo que viola la regla y falla si el guard no lo rechaza. Si tocás `scripts/check-layers.mjs`, mantené ese comportamiento — un control que puede apagarse solo necesita su propia prueba.

## Rutas y publicación

- Las direcciones se arman en `screens/routes.ts`, nunca a mano en un componente. **Una dirección no lleva datos del CV**: una versión va por su id aleatorio, nunca por la empresa ni el puesto.
- `base` de Vite es `/cv-match/` y **tiene que ser absoluta**. Con `./`, recargar en una dirección interna pide los scripts en una carpeta que no existe y la página queda en blanco, solo en GitHub Pages.
- El build copia `index.html` a `404.html`: es lo que permite recargar en cualquier dirección en Pages. `npm run check:build` lo verifica en el deploy, con autoprueba.

## Convenciones

- **Identificadores en inglés** (carpetas, archivos, variables, funciones, tipos). **Prosa y textos de usuario en español.**
- **Ningún texto que vea el usuario va escrito en un componente.** Todos viven en `shared/config/copy.ts`. La interfaz es en español; lo que se traduce al inglés es el CV, no la app.
- **Sin emojis** en el código, los comentarios, los mensajes de commit ni la interfaz. Donde harías una marca visual, usá un icono de Lucide o palabras.
- **`strict` de TypeScript está prendido, y `noUncheckedIndexedAccess` también.** Indexar un array devuelve `T | undefined`: manejalo, no lo silencies con `!`.
- **Los componentes de `shared/ui` no llevan `margin`.** Solo `padding` y `gap`; la separación la decide el contenedor.
- **Iconos: solo Lucide**, nunca emojis como iconos.

## Diseño

La aplicación y las plantillas del CV son **dos sistemas visuales separados y no comparten tokens**. La app usa Tailwind y puede tener modo oscuro; las plantillas usan las primitivas de `@react-pdf/renderer` y se ven siempre como se van a imprimir.

La plantilla Harvard tiene restricciones que **no son decorativas**: una columna, sin iconos, sin tablas de maquetado, sin color, encabezados de sección con los nombres estándar. Cada una existe porque un lector automático no procesa lo contrario. No las "mejores".

**Las plantillas no llevan `letterSpacing` ni `textAlign: 'justify'`.** Separan las letras, y un lector automático toma los huecos por espacios. `readPdf().spacedOut` lo mide y `buildPdf.test.ts` lo exige vacío.

**Un bloque con `wrap={false}` tiene que entrar siempre en una hoja.** Si no entra, react-pdf no lo corta: encima los renglones. Un puesto se parte entre viñetas (`bulletBlocks`), y `overlaps()` en `src/test` lo mide.

**La paleta oscura son variables comunes, no un segundo `@theme`**: Tailwind saca `@theme` de la media query y el tema claro desaparece.

## Qué está deliberadamente afuera

No lo agregues sin que te lo pidan:

- Cualquier integración con modelos de lenguaje, incluida una clave de API del usuario.
- Traducir con un servicio externo. La traducción usa solo el traductor integrado del navegador, que corre en el dispositivo (`domain/translate/browserTranslator.ts`); si no está, se escribe a mano.
- Guardar el inglés como un segundo CV completo. Es una capa de textos sobre el español (`domain/resume/translation.ts`): los hechos viven una sola vez.
- Cuentas, login, backend, base de datos.
- Un puntaje numérico de compatibilidad con filtros automáticos: no existe un estándar público, un número inventado es humo.
- Analítica o telemetría.
