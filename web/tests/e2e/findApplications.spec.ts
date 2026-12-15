// A recruiter finds applications among 10,000: a filter, a sort or a search narrows the rows and shows the total.
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const rows = '[role="row"][data-application-id]';

async function openGrid(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByTestId('application-total')).toHaveText('10,000 applications');
}

function cellsOfColumn(page: Page, column: number) {
  return page.locator(`${rows} [role="gridcell"]:nth-child(${column})`);
}

test('a status filter narrows the rows to that status and shows their total', async ({ page }) => {
  await openGrid(page);

  await page.getByLabel('Status', { exact: true }).selectOption('hired');

  await expect(page.getByTestId('application-total')).not.toHaveText('10,000 applications');
  await expect(page.getByTestId('application-total')).toHaveText(/^[\d,]+ applications$/);
  const statuses = await cellsOfColumn(page, 6).allTextContents();
  expect(new Set(statuses)).toEqual(new Set(['Hired']));
});

test('the status filter shows how many applications each status holds', async ({ page }) => {
  await openGrid(page);

  const hiredOption = page.getByLabel('Status', { exact: true }).locator('option[value="hired"]');

  await expect(hiredOption).toHaveText(/^Hired \([\d,]+\)$/);
});

test("a search by a candidate's name puts that candidate first", async ({ page }) => {
  await openGrid(page);
  const name = (await cellsOfColumn(page, 1).nth(10).textContent()) ?? '';

  await page.getByLabel('Search', { exact: true }).fill(name);

  await expect(cellsOfColumn(page, 1).first()).toHaveText(name);
});

test('a filter then a search narrow the rows together', async ({ page }) => {
  await openGrid(page);
  await page.getByLabel('Status', { exact: true }).selectOption('rejected');
  await expect(cellsOfColumn(page, 6).first()).toHaveText('Rejected');
  const name = (await cellsOfColumn(page, 1).first().textContent()) ?? '';

  await page.getByLabel('Search', { exact: true }).fill(name);

  await expect(cellsOfColumn(page, 1).first()).toHaveText(name);
  expect(new Set(await cellsOfColumn(page, 6).allTextContents())).toEqual(new Set(['Rejected']));
});

test('a sort by highest score puts the highest score first', async ({ page }) => {
  await openGrid(page);

  await page.getByLabel('Sort', { exact: true }).selectOption('-score');

  await expect(cellsOfColumn(page, 8).first()).toHaveText('100');
});

test('typing a search asks for one first page once the recruiter stops typing', async ({ page }) => {
  await openGrid(page);
  const searchRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('q=')) {
      searchRequests.push(request.url());
    }
  });

  await page.getByLabel('Search', { exact: true }).pressSequentially('awa diallo', { delay: 30 });

  await expect(page.getByTestId('application-total')).not.toHaveText('10,000 applications');
  expect(searchRequests).toHaveLength(1);
});
