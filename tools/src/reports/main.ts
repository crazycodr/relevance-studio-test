// `npm run report --workspace tools -- <suite>`: writes reports/<suite>/report.md from reports/<suite>/junit.xml.
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { JunitReportAdapter } from './adapters/JunitReportAdapter.ts';
import { MarkdownReportAdapter } from './adapters/MarkdownReportAdapter.ts';

const repositoryRoot = new URL('../../../', import.meta.url).pathname;
const suite = process.argv[2] ?? 'unit';
const suiteFolder = `${repositoryRoot}reports/${suite}/`;
// Playwright names files from its test folder, Vitest from the repository root.
const testFolders = ['', 'web/tests/e2e/'];

async function readPurpose(path: string): Promise<string> {
  const folder = testFolders.find((candidate) => existsSync(`${repositoryRoot}${candidate}${path}`));
  if (folder === undefined) {
    return '';
  }
  const firstLine = (await readFile(`${repositoryRoot}${folder}${path}`, 'utf8')).split('\n')[0] ?? '';
  return firstLine.startsWith('//') ? firstLine.slice(2).trim() : '';
}

const casesByFile = JunitReportAdapter.toTestCasesByFile(await readFile(`${suiteFolder}junit.xml`, 'utf8'));
const files = await Promise.all(
  [...casesByFile].map(async ([path, tests]) => ({ path, purpose: await readPurpose(path), tests })),
);
const markdown = MarkdownReportAdapter.toMarkdown({
  suite,
  commit: process.env.PIPELINE_COMMIT ?? 'unknown',
  date: new Date(),
  files,
});
await writeFile(`${suiteFolder}report.md`, markdown);
