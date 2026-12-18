import { expect, test } from '@playwright/test';

const url = 'http://127.0.0.1:5173/#/components/date-range-picker';
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 19, 12));
  await page.goto(url);
});

test('previews presets, confirms, discards drafts and clears the committed range', async ({
  page,
}) => {
  const demo = page.getByRole('region', { name: '选择日期范围', exact: true });
  const trigger = demo.getByRole('button', { name: '查询日期', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: '查询日期', exact: true });
  await dialog.getByRole('button', { name: '最近 7 天', exact: true }).click();
  await expect(dialog.getByRole('status')).toHaveText('2026-12-13 至 2026-12-19，共 7 天');
  await expect(trigger).toContainText('选择日期范围');
  await dialog.getByRole('button', { name: '确认范围', exact: true }).click();
  await expect(trigger).toContainText('2026-12-13 至 2026-12-19');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByLabel('输入范围', { exact: true }).fill('近30天');
  await expect(dialog.getByRole('status')).toHaveText('2026-11-20 至 2026-12-19，共 30 天');
  await dialog.getByRole('button', { name: '取消', exact: true }).click();
  await trigger.click();
  await expect(dialog.getByRole('status')).toHaveText('2026-12-13 至 2026-12-19，共 7 天');
  await dialog.getByLabel('输入范围', { exact: true }).fill('上周一到周五');
  await dialog.getByLabel('输入范围', { exact: true }).press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toContainText('2026-12-13 至 2026-12-19');
  await demo.getByRole('button', { name: '清空查询日期', exact: true }).click();
  await expect(trigger).toContainText('选择日期范围');
});

test('parses Chinese expressions, rejects invalid input and checks manual date order', async ({
  page,
}) => {
  await page.getByRole('button', { name: '查询日期', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '查询日期', exact: true });
  const input = dialog.getByLabel('输入范围', { exact: true });
  await input.fill('上周一到周五');
  await expect(dialog.getByRole('status')).toHaveText('2026-12-07 至 2026-12-11，共 5 天');
  await input.fill('不支持的日期');
  await expect(dialog.getByRole('status')).toContainText('未识别');
  await expect(dialog.getByRole('button', { name: '确认范围' })).toBeDisabled();
  await input.fill('近30天');
  await dialog.getByLabel('开始日期', { exact: true }).fill('2026-12-31');
  await expect(input).toHaveValue('');
  await expect(dialog.getByRole('status')).toHaveText('开始日期不能晚于结束日期');
  await dialog.getByLabel('结束日期', { exact: true }).fill('2026-12-31');
  await expect(dialog.getByRole('status')).toHaveText('2026-12-31 至 2026-12-31，共 1 天');
  await dialog.getByRole('button', { name: '确认范围', exact: true }).click();
  await expect(page.getByRole('button', { name: '查询日期', exact: true })).toContainText(
    '2026-12-31 至 2026-12-31',
  );
});

test('enforces bounds and keeps keyboard navigation inside the editor', async ({ page }) => {
  await page.getByRole('button', { name: '归档日期', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '归档日期', exact: true });
  await dialog.getByLabel('开始日期', { exact: true }).fill('2025-12-31');
  await dialog.getByLabel('结束日期', { exact: true }).fill('2026-01-01');
  await expect(dialog.getByRole('status')).toHaveText('开始日期不能早于 2026-01-01');
  await expect(dialog.getByRole('button', { name: '确认范围' })).toBeDisabled();
  await dialog.getByRole('button', { name: '最近 7 天', exact: true }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: '取消', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: '最近 7 天', exact: true })).toBeFocused();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  const states = page.getByRole('region', { name: '只读和禁用', exact: true });
  const readonly = states.getByRole('button', { name: '只读日期', exact: true });
  await readonly.focus();
  await readonly.press('ArrowDown');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(states.getByRole('button', { name: '禁用日期', exact: true })).toBeDisabled();
});

test('mobile panel fits the viewport and all date fields and actions are reachable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: '查询日期', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '查询日期', exact: true });
  await dialog.getByLabel('输入范围', { exact: true }).fill('近30天');
  const box = (await dialog.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  const start = (await dialog.getByLabel('开始日期', { exact: true }).boundingBox())!;
  const end = (await dialog.getByLabel('结束日期', { exact: true }).boundingBox())!;
  expect(end.y).toBeGreaterThan(start.y);
  await dialog.getByRole('button', { name: '确认范围', exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: '/tmp/auro-date-range-picker-mobile.png' });
  await dialog.getByRole('button', { name: '确认范围', exact: true }).click();
  await expect(page.getByRole('button', { name: '查询日期', exact: true })).toContainText(
    '2026-11-20 至 2026-12-19',
  );
});

test('uses the built-in calendar with SVG navigation and returns selection to the date field', async ({
  page,
}) => {
  const trigger = page.getByRole('button', { name: '查询日期', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: '查询日期', exact: true });
  await expect(dialog.locator('input[type="date"]')).toHaveCount(0);
  await expect(dialog.getByRole('status')).toHaveCount(0);
  await dialog.getByRole('button', { name: '选择开始日期', exact: true }).click();
  const grid = dialog.getByRole('grid', { name: '选择开始日期', exact: true });
  await expect(grid).toBeVisible();
  await expect(dialog.getByRole('status')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: '取消', exact: true })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: '确认范围', exact: true })).toHaveCount(0);
  await expect(dialog.locator('.au-date-range-picker__month-nav svg')).toHaveCount(2);
  await dialog.getByRole('button', { name: '上个月', exact: true }).click();
  await expect(dialog.locator('.au-date-range-picker__month-heading')).toHaveText('2026年 11月');
  await grid.getByRole('button', { name: '2026-11-20', exact: true }).click();
  await expect(dialog.getByLabel('开始日期', { exact: true })).toHaveValue('2026-11-20');
  await expect(dialog.getByLabel('开始日期', { exact: true })).toBeFocused();
  await expect(trigger).toContainText('选择日期范围');
  await dialog.getByRole('button', { name: '选择结束日期', exact: true }).click();
  const end = dialog.getByRole('grid', { name: '选择结束日期', exact: true });
  await end.getByRole('button', { name: '2026-12-19', exact: true }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(end.getByRole('button', { name: '2026-12-18', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('status')).toHaveText('2026-11-20 至 2026-12-18，共 29 天');
  await dialog.getByRole('button', { name: '确认范围', exact: true }).click();
  await expect(trigger).toContainText('2026-11-20 至 2026-12-18');
});

test('keeps the built-in calendar within mobile viewport and respects date limits', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: '归档日期', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '归档日期', exact: true });
  await dialog.getByRole('button', { name: '选择开始日期', exact: true }).click();
  await expect(dialog.getByRole('button', { name: '下个月', exact: true })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: '2027-01-01', exact: true })).toBeDisabled();
  const bounds = (await dialog.boundingBox())!;
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(844);
  expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  await page.screenshot({ path: '/tmp/auro-custom-calendar-mobile.png' });
  await dialog.getByRole('button', { name: '2026-12-08', exact: true }).click();
  await expect(dialog.getByLabel('开始日期', { exact: true })).toHaveValue('2026-12-08');
});
