import { test, expect } from '@playwright/test';
import { componentCatalog } from '../../apps/docs/src/examples/catalog';

const docsUrl = 'http://127.0.0.1:5173/';

test('5173 documents every component while 5174 remains a plain developer site', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(docsUrl);
  await expect(page.getByRole('heading', { name: 'Auro UI', exact: true })).toBeVisible();
  const navigation = page.getByRole('navigation', { name: '主导航', exact: true });
  await expect(navigation.getByRole('link')).toHaveCount(3);
  await expect(navigation.getByRole('link', { name: '工具函数', exact: true })).toBeVisible();
  await expect(navigation.getByRole('link', { name: /site|开发/i })).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: '在 GitHub 查看 Auro UI 源码', exact: true }),
  ).toHaveAttribute('href', 'https://github.com/wenwenalwaysoccupied/auro-ui');
  await expect(
    page.getByRole('link', { name: '在 GitHub 查看 Auro UI 源码', exact: true }),
  ).toContainText('Github');
  for (const item of componentCatalog) {
    await page.goto(`${docsUrl}#/components/${item.name}`);
    await expect(page.locator('h1')).toHaveText(`${item.title}${item.chinese}`);
    const examples = page.locator('.auro-example__preview');
    expect(await examples.count()).toBeGreaterThanOrEqual(item.name === 'icon' ? 1 : 2);
    for (const example of await examples.all()) await expect(example).toBeVisible();
    await expect(page.locator('#props tbody tr').first()).toBeVisible();
  }
  await page.goto('http://127.0.0.1:5174/');
  await expect(page.getByRole('button', { name: '收件箱', exact: true })).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(page.locator('aside, .auro-example, #props')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('component documentation shows and copies the exact running Vue source', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => sessionStorage.setItem('copied-code', value) },
    });
  });
  await page.goto(`${docsUrl}#/components/button`);
  const example = page.getByRole('region', { name: '点击事件', exact: true });
  await example.getByRole('button', { name: '创建项目', exact: true }).click();
  await expect(example.getByRole('status').filter({ hasText: '已触发' })).toHaveText(
    '已触发 1 次操作',
  );
  await example.getByRole('button', { name: '查看源码', exact: true }).click();
  await expect(example.locator('pre code')).toContainText("import { Button } from '@aurorz/ui'");
  await example.getByRole('button', { name: '复制示例源码', exact: true }).click();
  expect(await page.evaluate(() => sessionStorage.getItem('copied-code'))).toBe(
    await example.locator('pre code').textContent(),
  );
  await expect(page.locator('#props')).toContainText('loading');
  await expect(page.locator('#events')).toContainText('click');
});

test('utility documentation uses simple inputs and copies complete usage code', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => sessionStorage.setItem('copied-code', value) },
    });
  });
  await page.goto(`${docsUrl}#/utils`);
  await expect(page.locator('.auro-utils-table tbody tr')).toHaveCount(36);
  const example = page.getByRole('region', { name: 'amountCapital 示例', exact: true });
  await expect(example.locator('input')).toHaveCount(1);
  await example.locator('input').fill('123.45');
  await expect(example.locator('.auro-tool-result')).toContainText('壹佰贰拾叁元肆角伍分');
  await example.locator('summary').click();
  await example.getByRole('button', { name: '复制代码', exact: true }).click();
  expect(await page.evaluate(() => sessionStorage.getItem('copied-code'))).toContain(
    "from '@aurorz/utils'",
  );
  await page.getByRole('searchbox', { name: '搜索工具函数', exact: true }).fill('unique');
  await expect(page.getByRole('button', { name: 'unique', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'unique', exact: true }).click();
  await expect(page.getByRole('region', { name: 'unique 示例', exact: true })).toBeVisible();
});

test('mobile documentation keeps component navigation separate from developer site controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${docsUrl}#/components/button`);
  await page.getByRole('button', { name: '切换组件目录', exact: true }).click();
  const directory = page.getByRole('complementary', { name: '组件目录', exact: true });
  await directory.getByRole('searchbox', { name: '搜索组件', exact: true }).fill('Select');
  await directory.locator('a[href="#/components/select"]').click();
  await expect(page.locator('h1')).toHaveText('Select下拉选择');
  await expect(page.getByRole('button', { name: '切换组件目录', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  const example = page.getByRole('region', { name: '基础选择与清空', exact: true });
  await example.getByRole('combobox', { name: '前端框架', exact: true }).click();
  await page.getByRole('option', { name: 'Vue', exact: true }).click();
  await expect(example.getByRole('combobox', { name: '前端框架', exact: true })).toContainText(
    'Vue',
  );
  await page.screenshot({ path: '.artifacts/restored-docs-mobile.png' });
});

test('long component names stay inside sidebar links at desktop and mobile widths', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${docsUrl}#/components/date-range-picker`);
    if (width === 390)
      await page.getByRole('button', { name: '切换组件目录', exact: true }).click();
    const sidebar = page.getByRole('complementary', { name: '组件目录', exact: true });
    const link = sidebar.locator('a[href="#/components/date-range-picker"]');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('title', 'DateRangePicker 日期范围选择器');
    const bounds = (await link.boundingBox())!;
    const labels = await link.locator('span').all();
    const first = (await labels[0].boundingBox())!;
    const second = (await labels[1].boundingBox())!;
    expect(Math.abs(first.y + first.height / 2 - second.y - second.height / 2)).toBeLessThanOrEqual(
      1,
    );
    if (width === 1440)
      expect(
        await labels[1].evaluate((element) => element.scrollWidth <= element.clientWidth),
      ).toBe(true);
    for (const text of await link.locator('span').all()) {
      const box = (await text.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(bounds.x);
      expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width);
      expect(box.y + box.height).toBeLessThanOrEqual(bounds.y + bounds.height);
    }
    expect(await link.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/auro-sidebar-${width}.png` });
  }
});
