// A diagram is stale when its bitmap is missing or was rendered from another version of its source (DG-2).
import { describe, expect, it } from 'vitest';
import { DiagramFingerprintService } from '../../src/diagrams/DiagramFingerprintService.ts';

const source = Buffer.from('flowchart LR\n  web --> api\n');

describe('DiagramFingerprintService', () => {
  it('a diagram rendered from its current source is up to date', () => {
    const fingerprint = DiagramFingerprintService.fingerprintOf(source);

    const stale = DiagramFingerprintService.getStaleDiagrams([
      { name: 'infrastructure', source, recordedFingerprint: `${fingerprint}\n`, hasBitmap: true },
    ]);

    expect(stale).toEqual([]);
  });

  it('a diagram whose source changed since its render is stale', () => {
    const stale = DiagramFingerprintService.getStaleDiagrams([
      { name: 'infrastructure', source, recordedFingerprint: 'old', hasBitmap: true },
    ]);

    expect(stale).toEqual(['infrastructure']);
  });

  it('a diagram without a fingerprint is stale', () => {
    const stale = DiagramFingerprintService.getStaleDiagrams([
      { name: 'infrastructure', source, recordedFingerprint: undefined, hasBitmap: true },
    ]);

    expect(stale).toEqual(['infrastructure']);
  });

  it('a diagram without a bitmap is stale', () => {
    const fingerprint = DiagramFingerprintService.fingerprintOf(source);

    const stale = DiagramFingerprintService.getStaleDiagrams([
      { name: 'infrastructure', source, recordedFingerprint: fingerprint, hasBitmap: false },
    ]);

    expect(stale).toEqual(['infrastructure']);
  });
});
