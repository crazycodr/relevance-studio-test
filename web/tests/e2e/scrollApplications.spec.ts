// A recruiter opens the grid of their organisation and scrolls through its 10,000 applications.
import { expect, test } from '@playwright/test';

test('a recruiter scrolls from the first to the last of 10,000 applications', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('application-total')).toHaveText('10,000 applications');
  const grid = page.getByRole('grid');
  const body = page.getByTestId('grid-body');

  // The grid grows as pages answer; scrolling to its end asks for the next page, until the last one.
  await expect(async () => {
    await body.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(grid).toHaveAttribute('data-reached-rows', '10000', { timeout: 500 });
  }).toPass({ timeout: 150_000, intervals: [100] });
  await body.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });

  await expect(page.locator('[role="row"][aria-rowindex="10001"]')).toHaveAttribute('data-application-id', /^app_/);
});

test('opening the grid asks for its first page once', async ({ page }) => {
  const firstPageRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/applications?') && !request.url().includes('cursor=')) {
      firstPageRequests.push(request.url());
    }
  });

  await page.goto('/');
  await expect(page.locator('[role="row"][aria-rowindex="2"]')).toHaveAttribute('data-application-id', /^app_/);

  expect(firstPageRequests).toHaveLength(1);
});

test('a recruiter reads the grid in French', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Language').selectOption('fr');

  await expect(page.getByRole('columnheader').first()).toHaveText('Candidat');
});

test('a row shows its application again after scrolling back up past forgotten pages', async ({ page }) => {
  await page.goto('/');
  const body = page.getByTestId('grid-body');
  const grid = page.getByRole('grid');
  // Past the fifth page, the first pages are forgotten: only their cursors are kept.
  await expect
    .poll(
      async () => {
        await body.evaluate((element) => {
          element.scrollTop = element.scrollHeight;
        });
        return Number(await grid.getAttribute('data-reached-rows'));
      },
      { timeout: 60_000, intervals: [100] },
    )
    .toBeGreaterThanOrEqual(800);

  await body.evaluate((element) => {
    element.scrollTop = 0;
  });

  await expect(page.locator('[role="row"][aria-rowindex="2"]')).toHaveAttribute('data-application-id', /^app_/);
});
