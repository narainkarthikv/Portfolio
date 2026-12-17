import { expect, test } from '@playwright/test';

test('skill tooltip connector is round, anchored, and stays inside the viewport', async ({ page }) => {
  for (const viewport of [768, 1024, 1440]) {
    await page.setViewportSize({ width: viewport, height: 900 });
    await page.goto('/');

    const firstSkill = page.getByRole('region', { name: 'Beginner-level skills' }).locator('.skill-item').first();
    await firstSkill.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + rect.top - 400, behavior: 'instant' as ScrollBehavior });
    });
    await firstSkill.hover();

    const button = firstSkill.locator('button');
    const tooltip = firstSkill.locator('.skill-tooltip');
    const connector = firstSkill.locator('.skill-tooltip-arrow');

    await expect.poll(() => tooltip.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');

    const shape = await connector.evaluate((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return {
        borderRadius: Number.parseFloat(style.borderTopLeftRadius),
        width: Number.parseFloat(style.width),
        height: Number.parseFloat(style.height),
        centerX: rect.left + rect.width / 2,
      };
    });

    expect(shape.width).toBe(shape.height);
    expect(shape.borderRadius).toBeGreaterThanOrEqual(shape.width / 2);

    const buttonBox = await button.boundingBox();
    const bounds = await tooltip.boundingBox();
    expect(buttonBox).not.toBeNull();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(900);
    // Arrow aligns with hovered button center and tooltip stays anchored to button.
    expect(Math.abs(shape.centerX - (buttonBox!.x + buttonBox!.width / 2))).toBeLessThan(2);
    expect(Math.abs(bounds!.y + bounds!.height - buttonBox!.y)).toBeLessThan(32);
    await expect(page.locator('html')).toHaveClass(/custom-cursor-ready/);
    expect(await button.evaluate((el) => getComputedStyle(el).cursor)).toBe('none');
    await expect(button).toHaveClass(/cursor-default/);

    // Re-hovering must not progressively shrink the tooltip width.
    const firstWidth = bounds!.width;
    await page.mouse.move(10, 10);
    await expect.poll(() => tooltip.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
    await firstSkill.hover();
    await expect.poll(() => tooltip.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    const secondBounds = await tooltip.boundingBox();
    expect(secondBounds).not.toBeNull();
    expect(Math.abs(secondBounds!.width - firstWidth)).toBeLessThan(1);
    expect(secondBounds!.width).toBeGreaterThanOrEqual(238);

    // Keyboard focus reveals the tooltip inside the viewport as well.
    await page.mouse.move(10, 10);
    await expect.poll(() => tooltip.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
    await button.focus();
    await expect.poll(() => tooltip.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    const focusBounds = await tooltip.boundingBox();
    expect(focusBounds).not.toBeNull();
    expect(focusBounds!.x).toBeGreaterThanOrEqual(0);
    expect(focusBounds!.x + focusBounds!.width).toBeLessThanOrEqual(viewport);
  }
});

test('skill tooltip flips below when near the top of the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const firstSkill = page.getByRole('region', { name: 'Beginner-level skills' }).locator('.skill-item').first();
  await firstSkill.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + rect.top - 40, behavior: 'instant' as ScrollBehavior });
  });
  await firstSkill.hover();
  const tooltip = firstSkill.locator('.skill-tooltip');
  const buttonBox = await firstSkill.locator('button').boundingBox();
  await expect.poll(() => tooltip.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  const bounds = await tooltip.boundingBox();
  expect(bounds).not.toBeNull();
  expect(buttonBox).not.toBeNull();
  expect(bounds!.y).toBeGreaterThanOrEqual(buttonBox!.y + buttonBox!.height);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(900);
});

test('skill icons overlap in eight columns filling the container on tablet and desktop without changing mobile', async ({ page }) => {
  for (const viewport of [390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width: viewport, height: 900 });
    await page.goto('/');

    const measureSection = async (regionName: string) => {
      const skillSection = page.getByRole('region', { name: regionName });
      const grid = skillSection.locator('.skills-grid');
      return grid.evaluate((element) => {
        const gridRect = element.getBoundingClientRect();
        const col = element.closest('.md\\:col-span-2');
        const colRect = col ? col.getBoundingClientRect() : null;
        const items = [...element.querySelectorAll('.skill-item button')].map((button) => {
          const rect = button.getBoundingClientRect();
          const iconRect = button.querySelector('.skill-icon')?.getBoundingClientRect();
          return {
            left: rect.left,
            right: rect.right,
            top: Math.round(rect.top),
            width: rect.width,
            height: rect.height,
            iconWidth: iconRect?.width ?? 0,
            cursor: getComputedStyle(button).cursor,
          };
        });

        return {
          display: getComputedStyle(element).display,
          gridLeft: gridRect.left,
          gridRight: gridRect.right,
          colRight: colRect?.right ?? null,
          items,
        };
      });
    };

    const geometry = await measureSection('Intermediate-level skills');
    for (const item of geometry.items) {
      expect(item.cursor).toBe('default');
    }

    if (viewport >= 768) {
      const rows = new Map<number, typeof geometry.items>();
      for (const item of geometry.items) {
        expect(Math.abs(item.width - item.height)).toBeLessThan(0.5);
        expect(item.iconWidth).toBeGreaterThanOrEqual(15.5);
        const row = rows.get(item.top) ?? [];
        row.push(item);
        rows.set(item.top, row);
      }

      expect(rows.size).toBe(3); // 18 Intermediate skills -> 8 + 8 + 2
      const rowSizes = [...rows.values()].map((row) => row.length).sort((a, b) => b - a);
      expect(rowSizes).toEqual([8, 8, 2]);

      let expectedStep = 0;
      for (const row of rows.values()) {
        row.sort((a, b) => a.left - b.left);
        expect(Math.abs(row[0].left - geometry.gridLeft)).toBeLessThan(1);
        if (row.length === 8) {
          // Full row spans edge-to-edge inside the container.
          expect(Math.abs(row[7].right - geometry.gridRight)).toBeLessThan(1);
        }
        if (geometry.colRight !== null) {
          expect(row[row.length - 1].right).toBeLessThanOrEqual(geometry.colRight + 0.5);
        }
        for (let index = 1; index < row.length; index += 1) {
          const step = row[index].left - row[index - 1].left;
          const overlap = row[index - 1].right - row[index].left;
          const overlapRatio = overlap / row[index].width;
          if (expectedStep === 0) expectedStep = step;
          expect(Math.abs(step - expectedStep)).toBeLessThan(0.5);
          // Merged overlapping circles (~22.5% overlap across breakpoints).
          expect(overlap).toBeGreaterThan(5);
          expect(overlapRatio).toBeGreaterThan(0.18);
          expect(overlapRatio).toBeLessThan(0.28);
        }
      }

      // Beginner-level (7 items) must use the same column step as Intermediate-level.
      const beginner = await measureSection('Beginner-level skills');
      expect(beginner.items.length).toBe(7);
      expect(Math.abs(beginner.items[0].left - geometry.gridLeft)).toBeLessThan(1);
      for (let index = 1; index < beginner.items.length; index += 1) {
        expect(Math.abs(beginner.items[index].left - beginner.items[index - 1].left - expectedStep)).toBeLessThan(0.5);
      }
    } else {
      expect(geometry.display).toBe('flex');
      for (const item of geometry.items) {
        expect(item.height).toBeCloseTo(40, 0);
        expect(item.iconWidth).toBeCloseTo(20, 0);
      }
    }
  }
});
