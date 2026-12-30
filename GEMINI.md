# GEMINI.md — IPSUM Sistema de Gestión Financiera (`versionmil`) × BDS `<devs>`

> **Despliegue en Producción:** `https://versionmil.vercel.app`
> **Stack:** Next.js 16 (`App Router`) · React 19 · Tailwind CSS · DaisyUI / shadcn · Recharts
> **Arquitectura:** Costo **$0.00/mes** · Calidad Total · Cero Regresiones

## Reglas Inquebrantables en Google Antigravity

1. **Preservación Total de Rutas, Estilos y Componentes Existentes:**
   - Respetar al 100% las vistas y flujos existentes (`/`, `/movimientos`, `/movimientos/nuevo`, `/proyectos`, `/plantillas`, `/plantillas/crear`, `/plantillas/[id]/editar`, `/graficos`), estilos Tailwind/DaisyUI y configuración de compilación.
   - Nunca confirmar `node_modules/` ni `.next/` en Git.

2. **Estándar de IA Google Antigravity & Gemini (`gemini-helium` sobre `v1/interactions`):**
   - Cualquier integración con Gemini debe utilizar exclusivamente la API estable **Gemini Interactions (`v1`)** (`POST https://generativelanguage.googleapis.com/v1/interactions`) con el modelo predeterminado **`gemini-helium`** (o `@google/genai` >= `3.8.0`).
   - **Estrictamente prohibido** usar modelos deprecados o retirados (`gemini-2.5-*`, `gemini-2.0-*`, `gemini-1.5-*`, `gemini-4-argon`, `gemini-3-pro-preview`) o SDKs obsoletos (`@google/generative-ai`, `google-generativeai`).
   - Aplicar `store: false`, cero herramientas adjuntas en entradas no confiables y timeout determinista (`<= 25_000` ms) mediante `AbortSignal`.

3. **Seguridad OWASP No Disruptiva, Exportación Segura e Interoperabilidad con Agentes (`is-agentic`):**
   - `next.config.mjs` expone cabeceras OWASP seguras (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Vary: Accept`) sin bloquear fuentes de Google (`Geist`), `@vercel/analytics`, gráficos ni recursos estáticos.
   - `public/llms.txt`, `public/.well-known/llms.txt`, `public/sitemap.xml`, `public/robots.txt` y JSON-LD (`WebApplication`) documentan la plataforma limpiamente para buscadores y agentes autónomos.
   - `lib/safeExport.mjs` neutraliza inyección de fórmulas CSV (`=`, `+`, `-`, `@`, `\t`, `\r`) y genera resúmenes ejecutivos `%PDF-1.4` determinísticos con sello criptográfico SHA-256 sin dependencias externas.

4. **Tema Oficial Google Antigravity (`/theme`):**
   - Preset nativo disponible en `.agents/themes/bds-antigravity-theme.json` (`/theme import .agents/themes/bds-antigravity-theme.json`).

5. **Verificación QA Local ($0):**
   ```bash
   node --test tests/kaizen-config.test.mjs
   npm run build
   ```
