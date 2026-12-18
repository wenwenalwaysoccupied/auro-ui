import { expect, test } from '@playwright/test';

const url = 'http://127.0.0.1:5173/#/components/textarea';

test('textarea grows up to maxRows and shrinks when content is removed', async ({ page }) => {
  await page.goto(url);
  const section = page.getByRole('region', { name: '自动调整高度', exact: true });
  const input = section.getByRole('textbox', { name: '问题描述', exact: true });
  const initial = await input.evaluate((element) => element.getBoundingClientRect().height);
  await input.fill('第一行\n第二行\n第三行\n第四行');
  await expect
    .poll(() => input.evaluate((element) => element.getBoundingClientRect().height))
    .toBeGreaterThan(initial);
  await input.fill(Array.from({ length: 20 }, (_, index) => `第 ${index + 1} 行`).join('\n'));
  await expect
    .poll(() => input.evaluate((element) => getComputedStyle(element).overflowY))
    .toBe('auto');
  const bounds = await input.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      actual: element.getBoundingClientRect().height,
      expected:
        6 * parseFloat(style.lineHeight) +
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) +
        parseFloat(style.borderBottomWidth),
    };
  });
  expect(Math.abs(bounds.actual - bounds.expected)).toBeLessThanOrEqual(1);
  await input.fill('');
  await expect
    .poll(() => input.evaluate((element) => element.getBoundingClientRect().height))
    .toBe(initial);
  await expect(input).toHaveCSS('overflow-y', 'hidden');
});

test('textarea responds to container width and restored visibility', async ({ page }) => {
  await page.goto(url);
  const section = page.getByRole('region', { name: '自动调整高度', exact: true });
  const input = section.getByRole('textbox', { name: '问题描述', exact: true });
  await section.locator('.auro-example__preview').evaluate((element) => {
    (element as HTMLElement).style.width = '600px';
  });
  await input.fill('这是用来检查自动换行高度的一段较长的文本。'.repeat(6));
  const wide = await input.evaluate((element) => element.getBoundingClientRect().height);
  await section.locator('.auro-example__preview').evaluate((element) => {
    (element as HTMLElement).style.width = '220px';
  });
  await expect
    .poll(() => input.evaluate((element) => element.getBoundingClientRect().height))
    .toBeGreaterThan(wide);
  await input.evaluate((element) => {
    element.style.display = 'none';
  });
  await section.locator('textarea').evaluate((element) => {
    element.style.display = '';
  });
  await expect(input).toBeVisible();
  await expect(input).toHaveCSS('overflow-y', 'auto');
});

test('textarea respects native maxlength and preserves readonly content', async ({ page }) => {
  await page.goto(url);
  const section = page.getByRole('region', { name: '字数统计', exact: true });
  const input = section.getByRole('textbox', { name: '反馈内容', exact: true });
  await input.pressSequentially('a'.repeat(205));
  await expect(input).toHaveValue('a'.repeat(200));
  await expect(section.locator('.au-textarea__count')).toHaveText('200 / 200');
  await input.fill('中文😀');
  await expect(section.locator('.au-textarea__count')).toHaveText('4 / 200');
  const states = page.getByRole('region', { name: '禁用、只读和错误提示', exact: true });
  await expect(states.getByRole('textbox', { name: '禁用', exact: true })).toBeDisabled();
  const readonly = states.getByRole('textbox', { name: '只读', exact: true });
  await readonly.focus();
  await readonly.press('A');
  await expect(readonly).toHaveValue('可以选中并复制这段内容');
  await expect(readonly).toBeFocused();
  const invalid = states.getByRole('textbox', { name: '审核意见', exact: true });
  await expect(invalid).toHaveAttribute('aria-invalid', 'true');
  await expect(states.getByRole('alert')).toHaveText('请填写审核意见');
});

test('textarea remains within the mobile example width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  const section = page.getByRole('region', { name: '基础用法', exact: true });
  const input = section.getByRole('textbox', { name: '备注', exact: true });
  await input.fill('手机上的多行备注\n第二行内容');
  expect(
    await section
      .locator('.auro-example__preview')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await section.screenshot({ path: '/tmp/auro-textarea-mobile.png' });
});
