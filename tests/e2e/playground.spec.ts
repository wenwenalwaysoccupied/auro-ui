import { test, expect } from '@playwright/test';

test('site consumes the Badge subpath and its stylesheet', async ({ page }) => {
  const errors: string[] = [];
  const modules: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => modules.push(decodeURIComponent(request.url())));
  await page.goto('/');
  await expect(page.getByRole('button', { name: '收件箱', exact: true })).toBeVisible();
  for (const entry of ['badge.js', 'styles/badge.css']) {
    expect(
      modules.some((url) => url.includes(`/packages/ui/dist/${entry}`)),
      entry,
    ).toBe(true);
  }
  expect(modules.some((url) => url.includes('/packages/ui/src/'))).toBe(false);
  expect(
    modules.some((url) =>
      /\/packages\/ui\/dist\/(index\.js|style\.css|carousel\.js|table\.js)/.test(url),
    ),
  ).toBe(false);
  expect(errors).toEqual([]);
});

test('Badge responds to count, dot, zero and visibility controls', async ({ page }) => {
  await page.goto('/');
  const inbox = page
    .locator('.au-badge')
    .filter({ has: page.getByRole('button', { name: '收件箱', exact: true }) });
  const indicator = inbox.locator('.au-badge__content');
  await expect(indicator).toHaveText('8');
  await page.getByRole('button', { name: '增加数量' }).click();
  await expect(indicator).toHaveText('9');
  await page.getByRole('button', { name: '设为 120' }).click();
  await expect(indicator).toHaveText('99+');
  await expect(indicator).toHaveAttribute('title', '120');
  await page.getByRole('button', { name: '收件箱', exact: true }).click();
  await expect(indicator).toHaveCount(0);
  await page.getByRole('checkbox', { name: '显示零值' }).check();
  await expect(indicator).toHaveText('0');
  await page.getByRole('checkbox', { name: '小红点模式' }).check();
  await expect(indicator).toHaveClass(/--dot/);
  await expect(indicator).toHaveText('');
  await page.getByRole('checkbox', { name: '隐藏徽标' }).check();
  await expect(indicator).toHaveCount(0);
  await expect(page.getByRole('button', { name: '收件箱', exact: true })).toBeVisible();
});

test('Badge stays attached to its target on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const target = page.getByRole('button', { name: '收件箱', exact: true });
  const badge = page.locator('.au-badge').filter({ has: target }).locator('.au-badge__content');
  const targetBox = (await target.boundingBox())!;
  const badgeBox = (await badge.boundingBox())!;
  expect(Math.abs(badgeBox.x + badgeBox.width / 2 - targetBox.x - targetBox.width)).toBeLessThan(2);
  expect(Math.abs(badgeBox.y + badgeBox.height / 2 - targetBox.y)).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
