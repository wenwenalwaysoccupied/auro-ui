import { expect, test } from '@playwright/test';

const docs = 'http://127.0.0.1:5173/#/components/';

test('inline editing preserves drafts on blur and restores keyboard focus', async ({ page }) => {
  await page.goto(docs + 'inline-edit');
  const demo = page.getByRole('region', { name: '基础用法', exact: true });
  const trigger = demo.getByRole('button', { name: '修改项目名称：客户服务工作台', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const input = demo.getByRole('textbox', { name: '项目名称', exact: true });
  await expect(input).toBeFocused();
  expect(await input.evaluate((element) => (element as HTMLInputElement).selectionEnd)).toBe(7);
  await input.fill('客服管理');
  await demo.getByRole('button', { name: '查看源码', exact: true }).click();
  await expect(input).toHaveValue('客服管理');
  await input.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await input.fill('客服管理');
  await input.press('Enter');
  const saved = demo.getByRole('button', { name: '修改项目名称：客服管理', exact: true });
  await expect(saved).toBeFocused();
});

test('inline editing validates input in its dedicated example', async ({ page }) => {
  await page.goto(docs + 'inline-edit');
  const demo = page.getByRole('region', { name: '输入校验', exact: true });
  await demo.getByRole('button', { name: /^修改项目名称/ }).click();
  const input = demo.getByRole('textbox', { name: '项目名称', exact: true });
  await input.fill('');
  await input.press('Enter');
  await expect(demo.getByRole('alert')).toHaveText('请输入项目名称');
  await input.fill('客服管理');
  await input.press('Enter');
  await expect(
    demo.getByRole('button', { name: '修改项目名称：客服管理', exact: true }),
  ).toBeFocused();
});

test('async editing keeps failed drafts and permits retry', async ({ page }) => {
  await page.goto(docs + 'inline-edit');
  const demo = page.getByRole('region', { name: '异步保存', exact: true });
  await demo.getByRole('button', { name: '修改报表名称：每周销售报表', exact: true }).click();
  const input = demo.getByRole('textbox', { name: '报表名称', exact: true });
  await input.fill('已有报表');
  await demo.getByRole('button', { name: '保存报表名称', exact: true }).click();
  await expect(input).toHaveAttribute('readonly', '');
  await expect(demo.getByRole('button', { name: '取消修改报表名称', exact: true })).toBeDisabled();
  await expect(demo.locator('.auro-example__preview p')).toHaveText('已保存：每周销售报表');
  await expect(demo.getByRole('alert')).toHaveText('名称已存在，请换一个');
  await expect(input).toHaveValue('已有报表');
  await input.fill('每月销售报表');
  await demo.getByRole('button', { name: '保存报表名称', exact: true }).click();
  await expect(demo.locator('.auro-example__preview p')).toHaveText('已保存：每月销售报表');
  const states = page.getByRole('region', { name: '禁用和只读', exact: true });
  await expect(
    states.getByRole('button', { name: '修改名称：禁用内容', exact: true }),
  ).toBeDisabled();
  await expect(states.locator('.au-inline-edit__text')).toHaveText('只读内容');
});

test('copies into the real browser clipboard and preserves line breaks', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(docs + 'copy-button');
  const details = page.getByRole('region', { name: '复制文本', exact: true });
  await details.getByRole('button', { name: '复制订单号', exact: true }).click();
  await expect(
    details.getByRole('button', { name: '复制订单号，已复制', exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('AU202612180032');
  const code = page.getByRole('region', { name: '复制多行文本', exact: true });
  await code.getByRole('button', { name: '复制清单', exact: true }).click();
  await expect(code.getByRole('button', { name: '复制清单，已复制', exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await code.locator('.auro-example__preview pre').textContent(),
  );
});

test('shows failure when clipboard writing is rejected', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('Permission denied');
        },
      },
    });
  });
  await page.goto(docs + 'copy-button');
  const demo = page.getByRole('region', { name: '复制文本', exact: true });
  await demo.getByRole('button', { name: '复制订单号', exact: true }).click();
  await expect(demo.getByRole('status').filter({ hasText: '复制失败' })).toHaveText(
    '复制失败，请手动选择内容',
  );
  await expect(demo.getByRole('button', { name: '复制订单号', exact: true })).toBeEnabled();
  await expect(demo.getByRole('button', { name: /已复制/ })).toHaveCount(0);
});

test('narrow layouts keep editing controls and copy buttons within the example', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(docs + 'inline-edit');
  const demo = page.getByRole('region', { name: '基础用法', exact: true });
  await demo.getByRole('button', { name: /^修改项目名称/ }).click();
  await demo
    .getByRole('textbox', { name: '项目名称', exact: true })
    .fill('一个较长的项目名称用于检查手机上的编辑布局');
  expect(
    await demo
      .locator('.au-inline-edit__editor')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await expect(demo.getByRole('button', { name: '保存项目名称', exact: true })).toBeInViewport();
  await page.screenshot({ path: '/tmp/auro-inline-edit-mobile.png', fullPage: true });
  await page.goto(docs + 'copy-button');
  expect(
    await page
      .locator('.auro-example__preview')
      .first()
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await page.screenshot({ path: '/tmp/auro-copy-button-mobile.png', fullPage: true });
});

test('distinguishes copying the displayed text from copying the Vue example source', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => sessionStorage.setItem('copied-text', text) },
    });
  });
  await page.goto(docs + 'copy-button');
  const example = page.getByRole('region', { name: '复制多行文本', exact: true });
  await example.getByRole('button', { name: '复制清单', exact: true }).click();
  await expect(
    example.getByRole('button', { name: '复制清单，已复制', exact: true }),
  ).toBeVisible();
  const displayed = await example.locator('.auro-example__preview pre').textContent();
  expect(await page.evaluate(() => sessionStorage.getItem('copied-text'))).toBe(displayed);
  await example.getByRole('button', { name: '查看源码', exact: true }).click();
  await example.getByRole('button', { name: '复制示例源码', exact: true }).click();
  const source = await example.locator('.auro-example__code code').textContent();
  expect(await page.evaluate(() => sessionStorage.getItem('copied-text'))).toBe(source);
  expect(source).toContain("import { CopyButton } from '@aurorz/ui'");
  expect(source).not.toBe(displayed);
  expect(displayed).toBe('AU-1001\nAU-1002\nAU-1003');
  expect(displayed).not.toContain('createApp');
  expect(displayed).not.toContain('.use(');
  await expect(example.locator('.auro-example__tools [role="status"]')).toHaveText(
    '示例源码已复制',
  );
});
