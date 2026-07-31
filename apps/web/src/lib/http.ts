import { NextResponse } from 'next/server';

const defaultAllowedOrigins = [
  'http://127.0.0.1:8081',
  'http://localhost:8081',
  'http://127.0.0.1:19006',
  'http://localhost:19006',
  'http://127.0.0.1:3000',
  'http://localhost:3000',
];
const requestIds = new WeakMap<Request, string>();

function allowedOrigins() {
  return new Set(
    (process.env.ALLOWED_ORIGINS ?? defaultAllowedOrigins.join(','))
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  );
}

export function requestOriginIsAllowed(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'same-origin') return true;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    if (origin === new URL(request.url).origin) return true;
  } catch {
    return false;
  }
  return allowedOrigins().has(origin);
}

export function withCors<T extends NextResponse>(response: T, request: Request): T {
  const origin = request.headers.get('origin');
  if (origin && allowedOrigins().has(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.append('Vary', 'Origin');
  }
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Request-ID', getRequestId(request));
  return response;
}

export function getRequestId(request: Request) {
  const existing = requestIds.get(request);
  if (existing) return existing;
  const supplied = request.headers.get('x-request-id');
  const value = supplied && /^[A-Za-z0-9._:-]{8,128}$/.test(supplied) ? supplied : crypto.randomUUID();
  requestIds.set(request, value);
  return value;
}

export function preflight(request: Request) {
  const response = new NextResponse(null, { status: 204 });
  response.headers.set('Access-Control-Allow-Methods', 'GET,PUT,POST,PATCH,DELETE,OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Authorization,Content-Type,X-Client-Platform,X-Request-ID');
  response.headers.set('Access-Control-Max-Age', '86400');
  return withCors(response, request);
}

export function jsonError(request: Request, message: string, status: number, code?: string) {
  return withCors(NextResponse.json({ error: message, ...(code ? { code } : {}), requestId: getRequestId(request) }, { status }), request);
}

export async function readJson(request: Request, maxBytes = 1_500_000): Promise<unknown> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    throw new Error('UNSUPPORTED_MEDIA_TYPE');
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new Error('PAYLOAD_TOO_LARGE');
  return JSON.parse(raw) as unknown;
}
