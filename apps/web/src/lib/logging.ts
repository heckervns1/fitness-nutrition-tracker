import { getRequestId } from '@/lib/http';

export function logEvent(request: Request, event: string, fields: Record<string, unknown> = {}) {
  console.info(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    event,
    requestId: getRequestId(request),
    ...fields,
  }));
}

export function logError(request: Request, event: string, error: unknown, fields: Record<string, unknown> = {}) {
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'error',
    event,
    requestId: getRequestId(request),
    ...fields,
    error: error instanceof Error ? error.message : 'UNKNOWN_ERROR',
  }));
}
