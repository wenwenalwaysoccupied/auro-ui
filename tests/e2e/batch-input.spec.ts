import { expect, test } from '@playwright/test';

const url = 'http://127.0.0.1:5173/#/components/batch-input';

test('pastes, deduplicates and corrects entries before previewing data', async ({ page }) => {
  await page.goto(url);
  const demo = page.getByRole('region', { name: '批量添加邮箱', exact: true });
  const draft = demo.getByRole('textbox', { name: '成员邮箱', exact: true });
  await draft.evaluate((element) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData(
      'text/plain',
      'LIN@example.com，chen@example.com\nlin@example.com；alex@example\twu@example.com',
    );
    element.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }),
    );
  });
  await expect(demo.locator('.au-batch-input__item')).toHaveCount(4);
  await expect(demo.locator('.au-batch-input__status')).toContainText('已合并 1 项重复内容');
  await expect(demo.getByRole('button', { name: '预览提交内容', exact: true })).toBeDisabled();
  await demo.getByRole('button', { name: '1 项需修改', exact: true }).click();
  const editor = demo.getByRole('textbox', { name: '修改 alex@example', exact: true });
  await expect(editor).toBeFocused();
  await editor.fill('chen@example.com');
  await editor.press('Enter');
  await expect(demo.getByRole('alert')).toHaveText('此项已存在');
  await editor.fill('alex@example.com');
  await editor.press('Enter');
  await expect(draft).toBeFocused();
  await expect(demo.locator('.au-batch-input__item--invalid')).toHaveCount(0);
  await draft.fill('pending@example.com');
  await demo.getByRole('button', { name: '预览提交内容', exact: true }).click();
  await expect(demo.locator('.auro-batch-demo__feedback')).toHaveText(
    '请先添加输入区内容或完成当前修改',
  );
  await draft.press('Enter');
  await demo.getByRole('button', { name: '预览提交内容', exact: true }).click();
  await expect(demo.locator('.auro-batch-demo__result code')).toHaveText(
    'lin@example.com\nchen@example.com\nalex@example.com\nwu@example.com\npending@example.com',
  );
});

test('keeps overflow, permits recovery and respects disabled and read-only modes', async ({
  page,
}) => {
  await page.goto(url);
  const section = page.getByRole('region', { name: '手机号、自定义校验与数量限制', exact: true });
  const input = section.getByRole('textbox', { name: '手机号码', exact: true });
  await input.fill('13900139000；13700137000\n13600136000');
  await input.press('Enter');
  await expect(input).toHaveValue('13600136000');
  await section.getByRole('button', { name: '移除 13800138000', exact: true }).click();
  await input.press('Enter');
  await expect(input).toHaveValue('');
  await expect(
    section.getByRole('button', { name: '修改 13600136000', exact: true }),
  ).toBeVisible();
  await section.getByRole('switch', { name: '只读批量输入', exact: true }).click();
  await expect(input).toHaveAttribute('readonly');
  await expect(section.locator('.au-batch-input__remove')).toHaveCount(0);
  await section.getByRole('switch', { name: '禁用批量输入', exact: true }).click();
  await expect(input).toBeDisabled();
});

test('wraps long values and keeps inline editing usable on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  const demo = page.getByRole('region', { name: '批量添加邮箱', exact: true });
  await demo.getByRole('button', { name: '填入测试内容', exact: true }).click();
  await demo.getByRole('button', { name: '1 项需修改', exact: true }).click();
  const editor = demo.getByRole('textbox', { name: '修改 alex@example', exact: true });
  await expect(editor).toBeFocused();
  await editor.fill('alex@example.com');
  await editor.press('Enter');
  const draft = demo.getByRole('textbox', { name: '成员邮箱', exact: true });
  await draft.fill('a-very-long-email-address-for-layout-checking@example-long-domain.com');
  await draft.press('Enter');
  await expect(demo.locator('.au-batch-input__item')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
