import { expect, test } from '@playwright/test';

const expectedColors = {
  blue: { light: 'rgb(203, 213, 225)', dark: 'rgb(2, 6, 23)' },
  green: { light: 'rgb(236, 252, 203)', dark: 'rgb(10, 20, 10)' },
  orange: { light: 'rgb(255, 240, 220)', dark: 'rgb(18, 12, 8)' },
  luffy: { light: 'rgb(255, 249, 230)', dark: 'rgb(6, 10, 20)' },
} as const;

test('theme controls update the document theme, hero content, and computed light/dark colors', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.locator('body')).toHaveAttribute('data-theme', 'blue');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.locator('body')).toHaveCSS('background-color', expectedColors.blue.light);

  for (const [theme, colors] of Object.entries(expectedColors)) {
    await page.locator('#themeSelect').selectOption(theme);
    await expect(page.locator('body')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('body')).toHaveCSS('background-color', colors.light);
  }

  await expect(page.locator('#heroName')).toHaveText(/ナライン\s+カルティク/);
  await expect(page.locator('#profileImage')).toHaveAttribute(
    'src',
    /luffy-pfp\.webp/
  );
  await expect(page.locator('#profileImage')).toHaveAttribute(
    'srcset',
    /luffy-pfp-128\.webp 128w.*luffy-pfp-256\.webp 256w.*luffy-pfp\.webp 360w/
  );

  await page.locator('#themeSwitch').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect.poll(() => page.locator('html').evaluate((el) => el.classList.contains('theme-transitioning'))).toBe(false);

  for (const [theme, colors] of Object.entries(expectedColors)) {
    await page.locator('#themeSelect').selectOption(theme);
    await expect(page.locator('body')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('body')).toHaveCSS('background-color', colors.dark);
  }

  // Scroll Projects into view (lazy-initializes coverflow), flip the active card,
  // and verify scoped dark card-back styling compiles and applies.
  await page.locator('.projects-coverflow').evaluate((el) => {
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 120, behavior: 'instant' as ScrollBehavior });
  });
  await page.locator('.project-card.is-active [data-project-spin]').first().click();
  await expect(page.locator('.project-card.is-active .project-card-back')).toHaveCSS(
    'background-color',
    'rgba(10, 14, 24, 0.45)'
  );
});
