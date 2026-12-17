import { expect, test } from '@playwright/test';

test('homepage renders the core portfolio surface', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/AI-Augmented Software Engineer/i);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Narain Karthik'
  );
  const contextCursor = page.locator('.c-cursor');
  await expect(contextCursor).toBeAttached();
  await page.getByRole('button', { name: 'Toggle dark mode' }).hover();
  await expect(contextCursor).toHaveClass(/c-cursor-lift_active/);
  await expect(
    page.getByRole('img', { name: /Profile of Narain Karthik/i })
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Skills' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Education' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Certifications' })
  ).toBeVisible();
  await expect(page.locator('#themeSelect')).toHaveAccessibleName(
    'Select theme'
  );
  await expect(page.locator('#resume-download')).toHaveAttribute(
    'href',
    '/narainkarthik-cv.pdf'
  );
});

test('blog route renders its navigation, theme control, and resume link', async ({
  page,
}) => {
  await page.goto('/blog');

  await expect(page).toHaveTitle(/\| Blog$/i);
  await expect(
    page.getByRole('heading', { name: 'My Blog', level: 2 })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Back to portfolio' })
  ).toBeVisible();
  await expect(page.locator('#themeSelect')).toBeVisible();
  await expect(page.locator('#resume-download')).toBeVisible();

  const backButton = page.getByRole('link', { name: 'Back to portfolio' });
  const beforeHover = await backButton.evaluate(
    (element) => getComputedStyle(element).backgroundColor
  );
  await backButton.hover();
  await expect
    .poll(() =>
      backButton.evaluate(
        (element) => getComputedStyle(element).backgroundColor
      )
    )
    .not.toBe(beforeHover);

  const heading = page.getByRole('heading', { name: 'My Blog', level: 2 });
  const headingColor = await heading.evaluate(
    (element) => getComputedStyle(element).color
  );
  await heading.hover();
  await expect(heading).toHaveCSS('color', headingColor);
});

test('robots and sitemap routes respond successfully', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  const sitemap = await request.get('/sitemap.xml');

  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain('Sitemap:');
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain('<urlset');
});
