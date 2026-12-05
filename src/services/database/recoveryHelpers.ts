import type { RecoveryStatus, RecoveryTrend } from '../../types/database';

/**
 * Computes the next crop report recovery status from a farmer's check-in trend.
 */
export function computeNextRecoveryStatus(trend: RecoveryTrend): RecoveryStatus {
  if (trend === 'worsening') return 'escalated';
  if (trend === 'improving') return 'improving';
  return 'active';
}
