import { expect, test } from '@playwright/test';

const url = 'http://127.0.0.1:5173/#/components/creatable-select';

test('searches, creates, selects and finds the new item after reopening', async ({ page }) => {
  await page.goto(url);
  const demo = page.getByRole('region', { name: '搜索与创建', exact: true });
  const input = demo.getByRole('combobox', { name: '分类', exact: true });
  await input.click();
  await input.fill('开发');
  await expect(page.getByRole('option', { name: '开发', exact: true })).toBeVisible();
  await expect(page.getByRole('option', { name: /创建/ })).toHaveCount(0);
  await input.press('Enter');
  await expect(input).toHaveValue('开发');
  await input.click();
  await input.fill('供应商 A');
  await page.getByRole('option', { name: '创建“供应商 A”', exact: true }).click();
  await expect(input).toHaveValue('供应商 A');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(input).toBeFocused();
  await input.click();
  await input.fill('供应商 A');
  await expect(page.getByRole('option', { name: '供应商 A', exact: true })).toBeVisible();
  await expect(page.getByRole('option', { name: /创建/ })).toHaveCount(0);
  await input.press('Escape');
  await demo.getByRole('button', { name: '清空分类', exact: true }).click();
  await expect(input).toHaveValue('');
});

test('retains failed names and retries without updating selection prematurely', async ({
  page,
}) => {
  await page.goto(url);
  const demo = page.getByRole('region', { name: '异步创建', exact: true });
  const input = demo.getByRole('combobox', { name: '新建项目分类', exact: true });
  await input.fill('重复名称');
  await input.press('Enter');
  await expect(input).toHaveAttribute('readonly', '');
  await expect(demo.locator('.au-creatable-select__status')).toHaveText('正在创建…');
  await input.press('Enter');
  await expect(demo.getByRole('alert')).toHaveText('名称已被使用，请换一个');
  await expect(input).toHaveValue('重复名称');
  await expect(input).not.toHaveAttribute('readonly', '');
  await input.fill('客户支持');
  await input.press('Enter');
  await expect(input).toHaveValue('客户支持');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(demo.getByRole('alert')).toHaveCount(0);
});

test('supports keyboard selection and multiple creation without closing the list', async ({
  page,
}) => {
  await page.goto(url);
  const demo = page.getByRole('region', { name: '多选', exact: true });
  const input = demo.getByRole('combobox', { name: '标签', exact: true });
  await input.focus();
  await input.press('ArrowDown');
  const option = page.getByRole('option', { name: '紧急', exact: true });
  await expect(input).toHaveAttribute('aria-activedescendant', (await option.getAttribute('id'))!);
  await input.press('Enter');
  await expect(option).toHaveAttribute('aria-selected', 'true');
  await input.fill('需要回访');
  await input.press('Enter');
  await expect(input).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('option', { name: '需要回访', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await input.press('Tab');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(input).toHaveValue('紧急、需要回访');
  await demo.getByRole('button', { name: '清空标签', exact: true }).click();
  await expect(input).toHaveValue('');
});

test('mobile list stays within viewport and truncates long names', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  const demo = page.getByRole('region', { name: '搜索与创建', exact: true });
  const input = demo.getByRole('combobox', { name: '分类', exact: true });
  await input.fill('一个用于检查手机端换行和创建按钮的较长分类名称');
  const panel = page.locator('.au-creatable-select__panel');
  await expect(panel).toBeVisible();
  const bounds = await panel.boundingBox();
  const inputBounds = await input.boundingBox();
  expect(Math.abs(bounds!.width - inputBounds!.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(bounds!.x - inputBounds!.x)).toBeLessThanOrEqual(1);
  await expect(panel.locator('[role="option"] > span').last()).toHaveCSS(
    'text-overflow',
    'ellipsis',
  );
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
  expect(await panel.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  await page.screenshot({ path: '/tmp/auro-creatable-select-mobile.png' });
});

test('limits typed names and keeps long existing options inside the input width', async ({
  page,
}) => {
  await page.goto(url);
  const demo = page.getByRole('region', { name: '搜索与创建', exact: true });
  const input = demo.getByRole('combobox', { name: '分类', exact: true });
  await input.click();
  await input.pressSequentially('6'.repeat(70));
  await expect(input).toHaveValue('6'.repeat(50));
  await input.press('Enter');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await input.click();
  const option = page.getByRole('option', { name: '6'.repeat(50), exact: true });
  await expect(option).toHaveAttribute('title', '6'.repeat(50));
  const panel = page.locator('.au-creatable-select__panel');
  const box = await panel.boundingBox(),
    field = await input.boundingBox();
  expect(Math.abs(box!.width - field!.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(box!.x - field!.x)).toBeLessThanOrEqual(1);
});
