import type { HealthStatus } from '@fittrack/shared';

export function getHealthStatus(now = new Date()): HealthStatus {
  return {
    status: 'ok',
    service: 'fittrack-api',
    timestamp: now.toISOString(),
  };
}
