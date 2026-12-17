import { expect, test } from '@playwright/test';

test('desktop cursor initializes visibly and stays crisp across themes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const cursor = page.locator('body > .c-cursor');
  await expect(cursor).toHaveCount(1);
  await page.mouse.move(640, 360);
  await expect(page.locator('html')).toHaveClass(/custom-cursor-ready/);
  await expect.poll(() => page.evaluate(() => ({
    root: getComputedStyle(document.documentElement).cursor,
    body: getComputedStyle(document.body).cursor,
    button: getComputedStyle(document.querySelector('#themeSwitch')!).cursor,
  }))).toEqual({ root: 'none', body: 'none', button: 'none' });

  const readStyle = () => cursor.evaluate((element) => {
    const style = getComputedStyle(element);
    const alpha = Number(style.backgroundColor.slice(style.backgroundColor.lastIndexOf(',') + 1).replace(')', '').trim());
    return { alpha, filter: style.filter, backdropFilter: style.backdropFilter };
  });

  const lightStyle = await readStyle();
  expect(lightStyle.alpha).toBeGreaterThan(0);
  expect(lightStyle.filter).toBe('none');
  expect(lightStyle.backdropFilter).toBe('none');

  await page.locator('#themeSwitch').hover();
  const buttonWidth = await page.locator('#themeSwitch').evaluate((element) =>
    element.getBoundingClientRect().width
  );
  await expect.poll(() => cursor.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).borderTopLeftRadius)
  )).toBeGreaterThanOrEqual(8);
  await expect.poll(() => cursor.evaluate((element) =>
    element.getBoundingClientRect().width
  )).toBeGreaterThanOrEqual(buttonWidth + 14);
  await expect.poll(() => page.locator('#themeSwitch').evaluate((element) => {
    const transform = getComputedStyle(element).transform;
    return transform === 'none' ? 1 : new DOMMatrixReadOnly(transform).a;
  })).toBeGreaterThan(1.01);
  await expect.poll(() => readStyle().then((style) => style.alpha)).toBe(0);

  await page.locator('#themeSwitch').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect.poll(() => readStyle().then((style) => style.alpha)).toBe(0);
  const darkStyle = await readStyle();
  expect(darkStyle.filter).toBe('none');
  expect(darkStyle.backdropFilter).toBe('none');
});

test('rapid theme clicks resolve to the last requested state', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  await page.locator('#themeSwitch').evaluate((button) => {
    const bounds = button.getBoundingClientRect();
    const click = () => button.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      detail: 1,
      clientX: bounds.left + bounds.width / 2,
      clientY: bounds.top + bounds.height / 2,
    }));
    click();
    click();
    click();
  });

  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect.poll(() => page.locator('html').evaluate((root) =>
    root.classList.contains('theme-transitioning')
  )).toBe(false);
});
