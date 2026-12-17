import { expect, test } from '@playwright/test';

test('experience expand toggle keeps the hover cursor aligned', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const toggle = page.locator('.expand-button').first();
  const cursor = page.locator('body > .c-cursor');

  const hoverToggle = async () => {
    // Scroll with behavior: 'instant' and move the mouse directly so Playwright's
    // actionability scrollIntoView doesn't race main.ts's smooth scroll and pull
    // the button out from under the pointer mid-assertion.
    await toggle.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - window.innerHeight / 2 + rect.height / 2),
        behavior: 'instant' as ScrollBehavior,
      });
    });
    const box = await toggle.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  };

  await hoverToggle();
  await expect(cursor).toHaveClass(/c-cursor-lift_active/);

  const isCursorAligned = () => page.evaluate(() => {
      const cursorElement = document.querySelector<HTMLElement>('body > .c-cursor');
      const toggleElement = document.querySelector<HTMLElement>('.expand-button');
      if (!cursorElement || !toggleElement) return false;
      const cursorBounds = cursorElement.getBoundingClientRect();
      const toggleBounds = toggleElement.getBoundingClientRect();
      return Math.abs(cursorBounds.left + cursorBounds.width / 2 - (toggleBounds.left + toggleBounds.width / 2)) < 6 &&
        Math.abs(cursorBounds.top + cursorBounds.height / 2 - (toggleBounds.top + toggleBounds.height / 2)) < 6;
    });

  const expectCursorToWrapToggle = async () => {
    await expect.poll(isCursorAligned).toBe(true);
  };

  await toggle.click();
  await expect(toggle).toHaveText('Show less');
  await expect(cursor).not.toHaveClass(/c-cursor-lift_active/);

  await hoverToggle();
  await expect(cursor).toHaveClass(/c-cursor-lift_active/);
  await expectCursorToWrapToggle();

  await toggle.click();
  await expect(toggle).toHaveText('Show more');
  await expect(cursor).not.toHaveClass(/c-cursor-lift_active/);

  await hoverToggle();
  await expect(cursor).toHaveClass(/c-cursor-lift_active/);
  await expectCursorToWrapToggle();
});
