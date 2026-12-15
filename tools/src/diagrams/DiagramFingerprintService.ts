import { createHash } from 'node:crypto';

export interface DiagramFiles {
  name: string;
  source: Buffer;
  /** Fingerprint recorded by the render command next to the bitmap; undefined when missing. */
  recordedFingerprint: string | undefined;
  hasBitmap: boolean;
}

/** Whether each diagram's bitmap was rendered from its current source (diagrams standard, DG-2). */
export const DiagramFingerprintService = Object.freeze({
  /** The fingerprint of a Mermaid source: its SHA-256. */
  fingerprintOf(source: Buffer): string {
    return createHash('sha256').update(source).digest('hex');
  },

  /** Names of the diagrams whose bitmap is missing or older than their source. */
  getStaleDiagrams(diagrams: DiagramFiles[]): string[] {
    return diagrams
      .filter(
        (diagram) =>
          !diagram.hasBitmap ||
          diagram.recordedFingerprint?.trim() !== DiagramFingerprintService.fingerprintOf(diagram.source),
      )
      .map((diagram) => diagram.name);
  },
});
