import { expect, test } from '@playwright/test';

const docs = 'http://127.0.0.1:5173/#/components/';

test('pagination navigates, jumps, clamps and keeps compact page counts', async ({ page }) => {
  await page.goto(docs + 'pagination');
  const basic = page.getByRole('region', { name: '基础分页', exact: true });
  await expect(basic.getByRole('button', { name: '上一页', exact: true })).toBeDisabled();
  await basic.getByRole('button', { name: '下一页', exact: true }).click();
  await expect(basic.locator('[aria-current="page"]')).toHaveText('2');
  await basic.getByRole('button', { name: '第 12 页', exact: true }).click();
  await expect(basic.locator('[aria-current="page"]')).toHaveText('12');
  await expect(basic.getByRole('button', { name: '下一页', exact: true })).toBeDisabled();
  expect(await basic.locator('.au-pagination button').count()).toBeLessThanOrEqual(11);
  const jumper = page.getByRole('region', { name: '总数和跳页', exact: true });
  const input = jumper.getByRole('textbox', { name: '跳转页码', exact: true });
  await input.fill('8');
  await input.press('Enter');
  await expect(jumper.locator('[aria-current="page"]')).toHaveText('8');
  await expect(input).toHaveValue('');
  await input.fill('100');
  await jumper.getByRole('button', { name: '确定', exact: true }).click();
  await expect(jumper.locator('[aria-current="page"]')).toHaveText('25');
  await expect(jumper.locator('.au-pagination__total')).toHaveText('共 500 条');
});

test('breadcrumb links return to parent routes and current page is not interactive', async ({
  page,
}) => {
  await page.goto(docs + 'breadcrumb');
  const example = page.getByRole('region', { name: '页面链接', exact: true });
  const navigation = example.getByRole('navigation', { name: '面包屑导航', exact: true });
  await expect(navigation.locator('[aria-current="page"]')).toHaveText('面包屑');
  await expect(navigation.getByRole('link')).toHaveCount(2);
  const select = page.getByRole('region', { name: '监听选择', exact: true });
  await select.getByRole('button', { name: '工作区', exact: true }).click();
  await expect(select.locator('.auro-example__preview p')).toHaveText('已选择：工作区');
  await navigation.getByRole('link', { name: '组件', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Button按钮');
});

test('collapse toggles using keyboard, respects accordion and keeps input state', async ({
  page,
}) => {
  await page.goto(docs + 'collapse');
  const basic = page.getByRole('region', { name: '多项展开', exact: true });
  const delivery = basic.getByRole('button', { name: '配送说明', exact: true });
  const returns = basic.getByRole('button', { name: '退货说明', exact: true });
  await expect(delivery).toHaveAttribute('aria-expanded', 'true');
  await delivery.focus();
  await delivery.press('ArrowDown');
  await expect(returns).toBeFocused();
  await returns.press('Space');
  await expect(returns).toHaveAttribute('aria-expanded', 'true');
  await expect(delivery).toHaveAttribute('aria-expanded', 'true');
  const accordion = page.getByRole('region', { name: '手风琴模式', exact: true });
  await accordion.getByRole('button', { name: '通知设置', exact: true }).click();
  await expect(accordion.getByRole('button', { name: '账号设置', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(accordion.getByRole('button', { name: '安全设置', exact: true })).toBeDisabled();
  const custom = page.getByRole('region', { name: '自定义内容', exact: true });
  const input = custom.getByRole('textbox', { name: '备注内容', exact: true });
  await input.fill('保留这段备注');
  await custom.getByRole('button', { name: '备注', exact: true }).click();
  await expect(input).not.toBeVisible();
  await custom.getByRole('button', { name: '备注', exact: true }).click();
  await expect(input).toHaveValue('保留这段备注');
});

test('navigation controls fit mobile examples and retain usable targets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [component, title] of [
    ['pagination', '总数和跳页'],
    ['breadcrumb', '页面链接'],
    ['collapse', '多项展开'],
  ]) {
    await page.goto(docs + component);
    const example = page.getByRole('region', { name: title, exact: true });
    const preview = example.locator('.auro-example__preview');
    expect(await preview.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
    if (component === 'pagination') {
      await expect(example.locator('.au-pagination__position')).toBeVisible();
      await expect(example.locator('.au-pagination__pages')).not.toBeVisible();
      await example.getByRole('button', { name: '下一页', exact: true }).click();
      await expect(example.locator('.au-pagination__position')).toHaveText('2 / 25');
    }
    await example.screenshot({ path: `/tmp/auro-${component}-mobile.png` });
  }
});
