// Pipeline check: every diagram's bitmap matches its Mermaid source. Renders come from `npm run diagrams`.
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { DiagramFingerprintService } from './DiagramFingerprintService.ts';

const diagramsFolder = new URL('../../../docs/diagrams/', import.meta.url).pathname;
const sources = (await readdir(diagramsFolder)).filter((file) => file.endsWith('.mmd'));
const diagrams = await Promise.all(
  sources.map(async (file) => {
    const name = file.slice(0, -'.mmd'.length);
    const fingerprintFile = `${diagramsFolder}${name}.fingerprint`;
    return {
      name,
      source: await readFile(`${diagramsFolder}${file}`),
      recordedFingerprint: existsSync(fingerprintFile) ? await readFile(fingerprintFile, 'utf8') : undefined,
      hasBitmap: existsSync(`${diagramsFolder}${name}.png`),
    };
  }),
);
const staleDiagrams = DiagramFingerprintService.getStaleDiagrams(diagrams);

if (staleDiagrams.length > 0) {
  console.error(`Diagrams to render again with \`npm run diagrams\`: ${staleDiagrams.join(', ')}`);
  process.exitCode = 1;
} else {
  console.info(`${diagrams.length} diagrams up to date.`);
}
