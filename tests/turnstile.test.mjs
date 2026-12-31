import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BDS_TURNSTILE_SITEKEY,
  TURNSTILE_SITEVERIFY_URL,
  VERSIONMIL_PRODUCTION_HOSTNAMES,
  createReplayGuard,
  getTurnstileWidgetProps,
  verifyTurnstileToken,
} from '../lib/turnstile.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('Turnstile metadata & production allowlist exclude localhost/127.0.0.1', () => {
  assert.equal(BDS_TURNSTILE_SITEKEY, '0x4AAAAAAHKns41bx5gaMih9');
  assert.equal(VERSIONMIL_PRODUCTION_HOSTNAMES.includes('versionmil.vercel.app'), true);
  assert.equal(VERSIONMIL_PRODUCTION_HOSTNAMES.includes('localhost'), false);
  assert.equal(VERSIONMIL_PRODUCTION_HOSTNAMES.includes('127.0.0.1'), false);

  const props = getTurnstileWidgetProps('financial_entry');
  assert.equal(props['data-sitekey'], BDS_TURNSTILE_SITEKEY);
  assert.equal(props['data-action'], 'financial_entry');

  assert.equal(
    fs.existsSync(path.join(REPO_ROOT, 'app', 'api', 'turnstile', 'verify', 'route.ts')),
    true,
  );
  assert.equal(
    fs.existsSync(path.join(REPO_ROOT, 'components', 'turnstile-widget.tsx')),
    true,
  );
});

test('Turnstile siteverify enforces single-use token replay guard, action/hostname match, and fail-closed errors', async () => {
  const guard = createReplayGuard(16, 60_000);
  let calls = 0;

  const mockFetch = async (url) => {
    calls += 1;
    assert.equal(url, TURNSTILE_SITEVERIFY_URL);
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          success: true,
          action: 'financial_entry',
          hostname: 'versionmil.vercel.app',
        };
      },
    };
  };

  const okRes = await verifyTurnstileToken({
    token: 'tok-vmil-1',
    secret: 'unit-test-placeholder',
    expectedAction: 'financial_entry',
    replayGuard: guard,
    fetchImpl: mockFetch,
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.status, 200);
  assert.equal(calls, 1);

  const replayRes = await verifyTurnstileToken({
    token: 'tok-vmil-1',
    secret: 'unit-test-placeholder',
    expectedAction: 'financial_entry',
    replayGuard: guard,
    fetchImpl: mockFetch,
  });
  assert.equal(replayRes.ok, false);
  assert.equal(replayRes.status, 403);
  assert.equal(replayRes.reason, 'token_replayed');
  assert.equal(calls, 1);

  const badHost = await verifyTurnstileToken({
    token: 'tok-vmil-2',
    secret: 'unit-test-placeholder',
    expectedAction: 'financial_entry',
    replayGuard: guard,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      async json() {
        return { success: true, action: 'financial_entry', hostname: 'localhost' };
      },
    }),
  });
  assert.equal(badHost.ok, false);
  assert.equal(badHost.status, 403);
  assert.equal(badHost.reason, 'hostname_mismatch');

  const netErr = await verifyTurnstileToken({
    token: 'tok-vmil-3',
    secret: 'unit-test-placeholder',
    expectedAction: 'financial_entry',
    replayGuard: guard,
    fetchImpl: async () => {
      throw new Error('timeout');
    },
  });
  assert.equal(netErr.ok, false);
  assert.equal(netErr.status, 403);
  assert.equal(netErr.reason, 'siteverify_unreachable');
});
