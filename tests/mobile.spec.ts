import { expect, test } from '@playwright/test';

test('mobile header controls stay compact and fit at narrow widths', async ({
  page,
}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');

    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);

    const themeSelect = page.locator('#themeSelect');
    const selectorBox = await themeSelect.boundingBox();
    expect(selectorBox).not.toBeNull();
    expect(selectorBox!.width).toBeLessThanOrEqual(96);
    await expect(page.locator('#resume-download')).toBeVisible();
  }
});

test('mobile Nmoji case study exposes working previous and next tab controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.projects-coverflow').scrollIntoViewIfNeeded();

  const projects = page.locator('.project-card');
  const nmoji = projects.filter({ hasText: 'Nmoji' });
  const nextProject = page.getByRole('button', { name: 'View next project' });

  for (let index = 0; index < 5; index += 1) {
    if (await nmoji.evaluate((card) => card.classList.contains('is-active'))) break;
    await nextProject.click();
  }

  await expect(nmoji).toHaveClass(/is-active/);
  await nmoji.getByRole('button', { name: /Spin Nmoji case study/i }).click();

  const previousTab = nmoji.locator('[data-case-tab-prev]');
  const nextTab = nmoji.locator('[data-case-tab-next]');
  await expect(previousTab).toBeVisible();
  await expect(nextTab).toBeVisible();
  await expect(previousTab).toHaveCSS('width', '32px');
  await expect(nextTab).toHaveCSS('width', '32px');

  await nextTab.click();
  await expect(nmoji.locator('.project-case-dot-header[aria-selected="true"]')).toHaveAttribute(
    'data-tab-index',
    '1'
  );
  await previousTab.click();
  await expect(nmoji.locator('.project-case-dot-header[aria-selected="true"]')).toHaveAttribute(
    'data-tab-index',
    '0'
  );
});
