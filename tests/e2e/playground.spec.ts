import { test, expect } from '@playwright/test';

test('site consumes only the requested component and style entries from the workspace package', async ({
  page,
}) => {
  const errors: string[] = [];
  const modules: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => modules.push(decodeURIComponent(request.url())));
  await page.goto('/');
  await expect(page.getByRole('button', { name: '点击 0 次', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '下拉菜单', exact: true })).toBeVisible();
  for (const entry of ['button.js', 'dropdown.js', 'styles/button.css', 'styles/dropdown.css']) {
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

test('button and dropdown events work together on the plain page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '点击 0 次', exact: true }).click();
  await expect(page.getByRole('button', { name: '点击 1 次', exact: true })).toBeVisible();
  const trigger = page.getByRole('button', { name: '下拉菜单', exact: true });
  await trigger.click();
  await page.getByRole('menuitem', { name: '编辑', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('当前操作：编辑');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('button', { name: '点击 1 次', exact: true })).toBeVisible();
});

test('dropdown supports keyboard selection and dismissal on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: '下拉菜单', exact: true });
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: '编辑', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: '复制', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('当前操作：复制');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
