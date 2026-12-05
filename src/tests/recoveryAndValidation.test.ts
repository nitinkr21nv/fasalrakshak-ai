import { describe, expect, it } from 'vitest';
import { computeNextRecoveryStatus } from '../services/database/recoveryHelpers';
import { detectSelectionMismatches } from '../services/ai/calibration';
import {
  computeShorterSideResize,
  InvalidImageError,
  validateImageDimensions,
  validateImageFile,
} from '../services/ai/preprocess';

describe('Recovery transitions & validation guards', () => {
  it('maps recovery trends to expected report status transitions', () => {
    expect(computeNextRecoveryStatus('improving')).toBe('improving');
    expect(computeNextRecoveryStatus('worsening')).toBe('escalated');
    expect(computeNextRecoveryStatus('stable')).toBe('active');
  });

  it('rejects oversized, invalid-extension, and extreme aspect ratio inputs', () => {
    expect(() =>
      validateImageFile({ name: 'huge.jpg', type: 'image/jpeg', size: 30 * 1024 * 1024 }),
    ).toThrow(InvalidImageError);
    expect(() =>
      validateImageFile({ name: 'notes.txt', type: '', size: 512 }),
    ).toThrow(InvalidImageError);
    expect(() => validateImageDimensions(8000, 6000)).toThrow(InvalidImageError); // 48 MP > 40 MP
    expect(() => computeShorterSideResize(50, 1200)).toThrow(InvalidImageError); // 24:1 > 20:1
  });

  it('flags unsupported crops cleanly without requiring an AI prediction', () => {
    const warnings = detectSelectionMismatches('litchi', 'leaf', false, null);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]?.type).toBe('unsupported_crop');
  });
});
