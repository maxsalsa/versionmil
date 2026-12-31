import { NextResponse } from 'next/server';
import {
  BDS_TURNSTILE_SITEKEY,
  VERSIONMIL_PRODUCTION_HOSTNAMES,
  verifyTurnstileToken,
} from '@/lib/turnstile.mjs';

export async function GET() {
  return NextResponse.json({
    ok: true,
    sitekey: BDS_TURNSTILE_SITEKEY,
    enforced: Boolean(process.env.TURNSTILE_SECRET),
    allowedHostnames: VERSIONMIL_PRODUCTION_HOSTNAMES,
  });
}

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, reason: 'invalid_json' }, { status: 400 });
  }

  const token = String(body['cf-turnstile-response'] ?? body.token ?? '');
  const expectedAction = typeof body.action === 'string' && body.action.trim() ? body.action.trim() : undefined;
  const forwarded = request.headers.get('x-forwarded-for') ?? '';
  const remoteIp = forwarded.split(',')[0]?.trim() || '';
  const expectedHostnames = process.env.TURNSTILE_HOSTNAMES || VERSIONMIL_PRODUCTION_HOSTNAMES;

  const verification = await verifyTurnstileToken({
    token,
    secret: process.env.TURNSTILE_SECRET || '',
    expectedAction,
    expectedHostnames,
    remoteIp,
  });

  if (!verification.ok) {
    return NextResponse.json(
      { ok: false, error: 'turnstile_rejected', reason: verification.reason },
      { status: verification.status },
    );
  }

  return NextResponse.json({
    ok: true,
    hostname: verification.hostname,
    action: verification.action,
  });
}
