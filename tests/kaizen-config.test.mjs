import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import nextConfig from '../next.config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('next.config.mjs preserves existing options and exports non-breaking OWASP + Vary: Accept headers', async () => {
  assert.equal(nextConfig.output, undefined, 'output: "export" is not set, so async headers() is fully supported');
  assert.equal(nextConfig.typescript?.ignoreBuildErrors, true);
  assert.equal(nextConfig.images?.unoptimized, true);
  assert.equal(typeof nextConfig.headers, 'function');

  const rules = await nextConfig.headers();
  assert.ok(Array.isArray(rules) && rules.length >= 1);
  const globalRule = rules.find((r) => r.source === '/:path*');
  assert.ok(globalRule, 'Expected /:path* header rule');

  const map = Object.fromEntries(globalRule.headers.map((h) => [h.key, h.value]));
  assert.equal(map['X-Content-Type-Options'], 'nosniff');
  assert.equal(map['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(map['X-Frame-Options'], 'SAMEORIGIN');
  assert.equal(map.Vary, 'Accept');
  assert.equal(map['Content-Security-Policy'], undefined, 'Must not add restrictive CSP that could block external fonts/scripts');
});

test('GEMINI.md, Antigravity /theme preset, robots.txt, and llms.txt are valid', () => {
  const geminiMd = fs.readFileSync(path.join(REPO_ROOT, 'GEMINI.md'), 'utf8');
  assert.match(geminiMd, /gemini-helium/);
  assert.match(geminiMd, /v1\/interactions/);

  const theme = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, '.agents', 'themes', 'bds-antigravity-theme.json'),
      'utf8',
    ),
  );
  assert.equal(typeof theme.name, 'string');
  assert.equal(typeof theme.colors?.accent, 'string');
  assert.equal(typeof theme.code?.keyword, 'string');

  const robots = fs.readFileSync(path.join(REPO_ROOT, 'public', 'robots.txt'), 'utf8');
  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Allow:\s*\/llms\.txt/);

  const llms = fs.readFileSync(path.join(REPO_ROOT, 'public', 'llms.txt'), 'utf8');
  assert.match(llms, /^#\s+/m);
  assert.match(llms, /\/movimientos/);
  assert.match(llms, /\/proyectos/);
});
