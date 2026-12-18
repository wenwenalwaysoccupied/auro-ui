import { expect, test } from '@playwright/test';

const url = 'http://127.0.0.1:5173/#/components/segmented';

test('segmented supports mouse, keyboard and one tab stop', async ({ page }) => {
  await page.goto(url);
  const group = page
    .getByRole('region', { name: '基础用法', exact: true })
    .getByRole('radiogroup', { name: '统计范围' });
  const day = group.getByRole('radio', { name: '日', exact: true });
  const week = group.getByRole('radio', { name: '周', exact: true });
  const month = group.getByRole('radio', { name: '月', exact: true });
  await expect(week).toBeChecked();
  await group.locator('label').filter({ hasText: '月' }).click();
  await expect(month).toBeChecked();
  await month.press('ArrowRight');
  await expect(day).toBeChecked();
  await expect(day).toBeFocused();
  await day.press('End');
  await expect(month).toBeChecked();
  await month.press('Home');
  await expect(day).toBeChecked();
  await day.press('Space');
  await expect(day).toBeChecked();
  await expect(group.locator('input[tabindex="0"]')).toHaveCount(1);
});

test('keyboard skips disabled options, groups remain independent and forms receive selection', async ({
  page,
}) => {
  await page.goto(url);
  const group = page.getByRole('radiogroup', { name: '项目状态', exact: true });
  const all = group.getByRole('radio', { name: '全部', exact: true });
  const active = group.getByRole('radio', { name: '进行中', exact: true });
  await expect(group.getByRole('radio', { name: '已归档', exact: true })).toBeDisabled();
  await all.focus();
  await all.press('ArrowLeft');
  await expect(active).toBeChecked();
  await active.press('ArrowRight');
  await expect(all).toBeChecked();
  await expect(
    page
      .getByRole('radiogroup', { name: '统计范围' })
      .getByRole('radio', { name: '周', exact: true }),
  ).toBeChecked();
  const data = await group.evaluate((element) => {
    const form = document.createElement('form');
    element.parentNode?.insertBefore(form, element);
    form.append(element);
    const entries = Array.from(new FormData(form).entries());
    form.parentNode?.insertBefore(element, form);
    form.remove();
    return entries;
  });
  expect(data).toHaveLength(1);
  expect(data[0][1]).toBe('all');
});

test('block segments fill their container on mobile without overflowing the page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  const example = page.getByRole('region', { name: '占满容器', exact: true });
  const group = example.getByRole('radiogroup', { name: '报表内容' });
  const widths = await group
    .locator('label')
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width));
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
  const box = await group.boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  await group.locator('label').filter({ hasText: '趋势' }).click();
  await expect(group.getByRole('radio', { name: '趋势', exact: true })).toBeChecked();
  await example.screenshot({ path: '/tmp/auro-segmented-mobile.png' });
});
