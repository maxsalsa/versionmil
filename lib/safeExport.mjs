/**
 * Zero-dependency CSV Anti-Formula-Injection, Deterministic %PDF-1.4 Executive
 * Summary Report Generator (with SHA-256 cryptographic seal), and Schema.org
 * JSON-LD WebApplication metadata helper for the IPSUM Financial Suite.
 *
 * Compatible with Node.js >= 20 (`node --test`) and Next.js server/client bundles.
 */

const FORMULA_DANGEROUS_PREFIXES = new Set(['=', '+', '-', '@', '\t', '\r', '\n']);

export const EXPORT_SCHEMA_COLUMNS = Object.freeze({
  movimientos: Object.freeze([
    'id',
    'fecha',
    'tipo',
    'categoria',
    'detalle',
    'descripcion',
    'proyecto',
    'monto',
  ]),
  partidas: Object.freeze([
    'id',
    'codigo',
    'nombre',
    'categoria',
    'unidad',
    'cantidad',
    'costoUnitario',
    'subtotal',
    'proyecto',
  ]),
  plantillas: Object.freeze([
    'id',
    'nombre',
    'tipo',
    'categoria',
    'descripcion',
    'partidasCount',
    'montoEstimado',
  ]),
  proyectos: Object.freeze([
    'id',
    'nombre',
    'cliente',
    'estado',
    'presupuesto',
    'ingresos',
    'egresos',
    'balance',
  ]),
});

/**
 * Pure JavaScript FIPS 180-4 SHA-256 implementation returning a lowercase 64-char hex digest.
 * Works identically in Node.js, Edge Runtime, and browser environments with zero imports.
 *
 * @param {string | Uint8Array} input
 * @returns {string}
 */
export function computeSha256Hex(input) {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  const bytes =
    typeof input === 'string'
      ? new TextEncoder().encode(input)
      : input instanceof Uint8Array
        ? input
        : new TextEncoder().encode(String(input ?? ''));

  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;
  const paddedLen = (((bytes.length + 9 + 63) >> 6) << 6);
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes, 0);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const x0 = w[i - 15];
      const s0 = ((x0 >>> 7) | (x0 << 25)) ^ ((x0 >>> 18) | (x0 << 14)) ^ (x0 >>> 3);
      const x1 = w[i - 2];
      const s1 = ((x1 >>> 17) | (x1 << 15)) ^ ((x1 >>> 19) | (x1 << 13)) ^ (x1 >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((word) => word.toString(16).padStart(8, '0'))
    .join('');
}

/**
 * Neutralizes CSV / spreadsheet formula injection (CWE-1236) for Excel, LibreOffice Calc,
 * and Google Sheets. Numeric primitives (including negative numbers like -420000) are
 * preserved as numbers; any string cell beginning with `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`
 * (or preceded by spaces before a formula trigger) is prefixed with a single quote `'`.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }

  const raw = String(value);
  if (raw.length === 0) {
    return '';
  }

  const firstChar = raw[0];
  const trimmedFirst = raw.trimStart()[0] ?? '';
  if (
    FORMULA_DANGEROUS_PREFIXES.has(firstChar) ||
    FORMULA_DANGEROUS_PREFIXES.has(trimmedFirst)
  ) {
    return `'${raw}`;
  }
  return raw;
}

/**
 * Formats a sanitized cell per RFC 4180 (quoting cells containing delimiters, quotes, or newlines).
 *
 * @param {unknown} value
 * @param {string} [delimiter=',']
 * @returns {string}
 */
export function encodeCsvField(value, delimiter = ',') {
  const safe = sanitizeCsvCell(value);
  const mustQuote =
    safe.includes(delimiter) ||
    safe.includes('"') ||
    safe.includes('\r') ||
    safe.includes('\n');
  if (!mustQuote) {
    return safe;
  }
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Exports rows of `movimientos`, `partidas`, `plantillas`, or `proyectos` into an
 * anti-formula-injection RFC 4180 CSV string.
 *
 * @param {Array<Record<string, unknown>>} rows
 * @param {{
 *   entity?: 'movimientos' | 'partidas' | 'plantillas' | 'proyectos',
 *   columns?: ReadonlyArray<string>,
 *   delimiter?: string,
 *   includeBom?: boolean
 * }} [options]
 * @returns {string}
 */
export function serializeSafeCsv(rows, options = {}) {
  const list = Array.isArray(rows) ? rows : [];
  const delimiter = options.delimiter || ',';
  const presetCols = options.entity ? EXPORT_SCHEMA_COLUMNS[options.entity] : undefined;

  let columns = Array.isArray(options.columns) && options.columns.length > 0
    ? [...options.columns]
    : presetCols
      ? [...presetCols]
      : [];

  if (columns.length === 0 && list.length > 0) {
    const seen = new Set();
    for (const row of list) {
      if (row && typeof row === 'object') {
        for (const key of Object.keys(row)) {
          seen.add(key);
        }
      }
    }
    columns = [...seen];
  }

  const headerLine = columns.map((col) => encodeCsvField(col, delimiter)).join(delimiter);
  const dataLines = list.map((row) =>
    columns
      .map((col) => encodeCsvField(row && typeof row === 'object' ? row[col] : '', delimiter))
      .join(delimiter),
  );

  const body = [headerLine, ...dataLines].join('\r\n') + '\r\n';
  return options.includeBom ? `\uFEFF${body}` : body;
}

/**
 * Converts UTF-8 Spanish text into safe WinAnsi/Latin-1 PDF literal string content.
 *
 * @param {unknown} text
 * @returns {string}
 */
function escapePdfText(text) {
  const normalized = String(text ?? '')
    .replace(/₡|₵/g, 'CRC ')
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");

  let out = '';
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i);
    if (code === 0x0d || code === 0x0a || code === 0x09) {
      out += ' ';
    } else if (code >= 0x20 && code <= 0xff) {
      const ch = normalized[i];
      if (ch === '\\' || ch === '(' || ch === ')') {
        out += `\\${ch}`;
      } else {
        out += ch;
      }
    } else {
      out += '?';
    }
  }
  return out;
}

/**
 * Formats a numeric or string amount deterministically with 2 decimals and thousands separators.
 *
 * @param {unknown} raw
 * @returns {{ numeric: number, formatted: string }}
 */
function parseAndFormatAmount(raw) {
  let num = 0;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    num = raw;
  } else if (typeof raw === 'string') {
    const cleaned = raw.replace(/[^0-9.-]+/g, '');
    const parsed = Number.parseFloat(cleaned);
    if (Number.isFinite(parsed)) {
      num = parsed;
    }
  }
  const sign = num < 0 ? '-' : '';
  const absFixed = Math.abs(num).toFixed(2);
  const [intPart, decPart] = absFixed.split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return { numeric: num, formatted: `${sign}${grouped}.${decPart}` };
}

function asciiBytes(str) {
  const buf = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    buf[i] = str.charCodeAt(i) & 0xff;
  }
  return buf;
}

/**
 * Generates a deterministic, dependency-free `%PDF-1.4` Executive Financial Summary
 * byte buffer (`Uint8Array` or Node `Buffer`) embedded with a cryptographic SHA-256 seal.
 *
 * @param {{
 *   appName?: string,
 *   appUrl?: string,
 *   reportTitle?: string,
 *   period?: string,
 *   currency?: string,
 *   generatedAt?: string,
 *   entity?: 'movimientos' | 'partidas' | 'plantillas' | 'proyectos',
 *   totals?: { ingresos?: number, egresos?: number, balance?: number },
 *   items?: Array<Record<string, unknown>>
 * }} [report]
 * @returns {{ pdfBytes: Uint8Array, sha256Seal: string, canonicalDigestInput: string }}
 */
export function generateExecutiveSummaryPdf(report = {}) {
  const appName = String(report.appName || 'IPSUM - Sistema de Gestion Financiera').trim();
  const appUrl = String(report.appUrl || 'https://ipsumnueva.vercel.app').trim();
  const reportTitle = String(report.reportTitle || 'Resumen Ejecutivo Financiero').trim();
  const period = String(report.period || 'Periodo Consolidado 2026').trim();
  const currency = String(report.currency || 'CRC').trim().toUpperCase();
  const generatedAt = String(report.generatedAt || '2026-12-30T00:00:00Z').trim();
  const entity = report.entity || 'movimientos';
  const items = Array.isArray(report.items) ? report.items : [];

  let computedIngresos = 0;
  let computedEgresos = 0;
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const amt = parseAndFormatAmount(
      item.monto ?? item.subtotal ?? item.montoEstimado ?? item.presupuesto ?? item.balance ?? 0,
    ).numeric;
    const tipo = String(item.tipo || '').toLowerCase();
    if (tipo === 'gasto' || tipo === 'egreso') {
      computedEgresos += Math.abs(amt);
    } else if (tipo === 'ingreso') {
      computedIngresos += Math.abs(amt);
    } else if (amt < 0) {
      computedEgresos += Math.abs(amt);
    } else {
      computedIngresos += amt;
    }
  }

  const ingresosNum =
    report.totals?.ingresos !== undefined
      ? parseAndFormatAmount(report.totals.ingresos).numeric
      : computedIngresos;
  const egresosNum =
    report.totals?.egresos !== undefined
      ? parseAndFormatAmount(report.totals.egresos).numeric
      : computedEgresos;
  const balanceNum =
    report.totals?.balance !== undefined
      ? parseAndFormatAmount(report.totals.balance).numeric
      : ingresosNum - egresosNum;

  const ingresosFmt = parseAndFormatAmount(ingresosNum).formatted;
  const egresosFmt = parseAndFormatAmount(egresosNum).formatted;
  const balanceFmt = parseAndFormatAmount(balanceNum).formatted;

  const canonicalRows = items.map((item, idx) => {
    const label = sanitizeCsvCell(
      item?.detalle ?? item?.nombre ?? item?.descripcion ?? item?.codigo ?? `Item-${idx + 1}`,
    );
    const project = sanitizeCsvCell(item?.proyecto ?? item?.categoria ?? item?.estado ?? '-');
    const amount = parseAndFormatAmount(
      item?.monto ?? item?.subtotal ?? item?.montoEstimado ?? item?.presupuesto ?? item?.balance ?? 0,
    ).formatted;
    return `${idx + 1}|${label}|${project}|${amount}`;
  });

  const canonicalDigestInput = [
    `app=${appName}`,
    `url=${appUrl}`,
    `title=${reportTitle}`,
    `entity=${entity}`,
    `period=${period}`,
    `generatedAt=${generatedAt}`,
    `currency=${currency}`,
    `ingresos=${ingresosFmt}`,
    `egresos=${egresosFmt}`,
    `balance=${balanceFmt}`,
    `count=${items.length}`,
    ...canonicalRows,
  ].join('\n');

  const sha256Seal = computeSha256Hex(canonicalDigestInput);

  /** @type {Array<[string, number, number, number, string]>} */
  const textLines = [
    ['F2', 15, 50, 748, `${appName}`],
    ['F1', 10, 50, 731, `${reportTitle} | Modulo: ${entity.toUpperCase()} | ${appUrl}`],
    ['F1', 9, 50, 716, `Periodo: ${period} | Emitido UTC: ${generatedAt}`],
    ['F1', 10, 50, 700, '-'.repeat(82)],
    ['F2', 11, 50, 680, `Total Ingresos / Presupuesto: ${currency} ${ingresosFmt}`],
    ['F2', 11, 50, 663, `Total Egresos / Costos:       ${currency} ${egresosFmt}`],
    ['F2', 12, 50, 643, `Balance Neto Consolidado:     ${currency} ${balanceFmt}`],
    ['F1', 10, 50, 625, `Registros auditados (${entity}): ${items.length}`],
    ['F1', 10, 50, 610, '-'.repeat(82)],
    ['F2', 10, 50, 592, 'Detalle de Registros (Sanitizados contra Formula-Injection):'],
  ];

  let cursorY = 574;
  const maxListed = Math.min(items.length, 22);
  for (let i = 0; i < maxListed; i += 1) {
    const item = items[i] || {};
    const label = sanitizeCsvCell(
      item.detalle ?? item.nombre ?? item.descripcion ?? item.codigo ?? `Registro ${i + 1}`,
    ).slice(0, 42);
    const meta = sanitizeCsvCell(item.proyecto ?? item.categoria ?? item.tipo ?? '-').slice(0, 20);
    const amt = parseAndFormatAmount(
      item.monto ?? item.subtotal ?? item.montoEstimado ?? item.presupuesto ?? item.balance ?? 0,
    ).formatted;
    textLines.push([
      'F1',
      9,
      50,
      cursorY,
      `${String(i + 1).padStart(2, '0')}. ${label} [${meta}] -> ${currency} ${amt}`,
    ]);
    cursorY -= 16;
  }
  if (items.length > maxListed) {
    textLines.push([
      'F1',
      9,
      50,
      cursorY,
      `... (+${items.length - maxListed} registros adicionales incluidos en el sello SHA-256)`,
    ]);
  }

  textLines.push(['F1', 9, 50, 112, '-'.repeat(82)]);
  textLines.push(['F2', 9, 50, 96, `SHA-256 Seal: ${sha256Seal}`]);
  textLines.push([
    'F1',
    8,
    50,
    80,
    'Reporte deterministico %PDF-1.4 sin dependencias externas | BDS <devs> Suite IPSUM.',
  ]);

  const streamOps = [
    '0.07 0.24 0.48 rg',
    '50 766 512 4 re f',
    '0 0 0 rg',
    ...textLines.map(
      ([font, size, x, y, txt]) => `BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(txt)}) Tj ET`,
    ),
  ];
  const streamBytes = asciiBytes(streamOps.join('\n'));

  const titleEsc = escapePdfText(`${reportTitle} - ${appName}`);
  const authorEsc = escapePdfText(appName);

  const obj1 = asciiBytes('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  const obj2 = asciiBytes('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  const obj3 = asciiBytes(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
  );
  const obj4 = asciiBytes(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
  );
  const obj5 = asciiBytes(
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
  );

  const obj6Prefix = asciiBytes(`6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
  const obj6Suffix = asciiBytes('\nendstream\nendobj\n');
  const obj6 = new Uint8Array(obj6Prefix.length + streamBytes.length + obj6Suffix.length);
  obj6.set(obj6Prefix, 0);
  obj6.set(streamBytes, obj6Prefix.length);
  obj6.set(obj6Suffix, obj6Prefix.length + streamBytes.length);

  const obj7 = asciiBytes(
    `7 0 obj\n<< /Title (${titleEsc}) /Author (${authorEsc}) /Subject (SHA-256:${sha256Seal}) /Producer (IPSUM Deterministic PDF 1.4 Engine) >>\nendobj\n`,
  );

  const objects = [obj1, obj2, obj3, obj4, obj5, obj6, obj7];
  const header = new Uint8Array([
    0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a,
    0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a,
  ]);

  const offsets = [];
  let cursor = header.length;
  for (const obj of objects) {
    offsets.push(cursor);
    cursor += obj.length;
  }

  const xrefOffset = cursor;
  const xrefLines = [
    `xref\n0 ${objects.length + 1}\n`,
    '0000000000 65535 f \n',
    ...offsets.map((off) => `${String(off).padStart(10, '0')} 00000 n \n`),
  ];
  const xrefBytes = asciiBytes(xrefLines.join(''));
  const trailerBytes = asciiBytes(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  );

  const totalLen = cursor + xrefBytes.length + trailerBytes.length;
  const out =
    typeof Buffer !== 'undefined' ? Buffer.allocUnsafe(totalLen) : new Uint8Array(totalLen);

  let pos = 0;
  out.set(header, pos);
  pos += header.length;
  for (const obj of objects) {
    out.set(obj, pos);
    pos += obj.length;
  }
  out.set(xrefBytes, pos);
  pos += xrefBytes.length;
  out.set(trailerBytes, pos);

  return {
    pdfBytes: out,
    sha256Seal,
    canonicalDigestInput,
  };
}

/**
 * Builds clean Schema.org `WebApplication` JSON-LD structured data for `is-agentic`
 * discovery without altering visual styles or blocking client hydration.
 *
 * @param {{
 *   name: string,
 *   url: string,
 *   description: string,
 *   featureList?: string[],
 *   inLanguage?: string
 * }} config
 */
export function buildSoftwareApplicationJsonLd(config) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: config.name,
    url: config.url,
    description: config.description,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    inLanguage: config.inLanguage || 'es-CR',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CRC',
    },
    featureList: config.featureList || [
      'Control de movimientos financieros de construccion',
      'Presupuestos, partidas y plantillas operativas',
      'Exportacion segura CSV anti-formula-injection y %PDF-1.4 con sello SHA-256',
    ],
  };
}
