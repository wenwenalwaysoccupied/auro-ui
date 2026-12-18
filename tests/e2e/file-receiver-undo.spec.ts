import { expect, test } from '@playwright/test';
const docs = 'http://127.0.0.1:5173/#/components/';

test('receives file selection, drops and pasted files, and validates types', async ({ page }) => {
  await page.goto(`${docs}file-receiver`);
  const demo = page.getByRole('region', { name: '添加文件', exact: true });
  await demo
    .locator('input[type="file"]')
    .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(demo.getByRole('list', { name: '文件列表' })).toContainText('notes.txt');
  await expect(demo.locator('.au-file-receiver__status')).toContainText('已添加');
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(['drop'], 'drop.txt', { type: 'text/plain' }));
    return data;
  });
  await demo
    .getByRole('group', { name: '添加附件', exact: true })
    .dispatchEvent('drop', { dataTransfer: transfer });
  await demo.getByRole('group', { name: '添加附件', exact: true }).evaluate((element) => {
    const data = new DataTransfer();
    data.items.add(new File(['paste'], 'paste.png', { type: 'image/png' }));
    element.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  });
  await expect(demo.locator('.au-file-receiver__item')).toHaveCount(3);
  await demo.getByRole('button', { name: '移除notes.txt', exact: true }).click();
  await expect(demo.locator('.au-file-receiver__item')).toHaveCount(2);
  const limits = page.getByRole('region', { name: '限制类型和大小', exact: true });
  await limits
    .locator('input[type="file"]')
    .setInputFiles({ name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('text') });
  await expect(limits.getByRole('alert')).toContainText('不支持此文件类型');
});

test('uploads with real request outcomes, retries and supports manual start', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/files', async (route) => {
    calls++;
    await route.fulfill({
      status: calls === 1 ? 500 : 200,
      contentType: 'application/json',
      body: '{"id":"saved"}',
    });
  });
  await page.goto(`${docs}file-receiver`);
  const upload = page.getByRole('region', { name: '上传与重试', exact: true });
  await upload
    .locator('input[type="file"]')
    .setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: Buffer.from('pdf') });
  await expect(upload.locator('.au-file-receiver__status')).toContainText('上传失败，请重试');
  await upload.getByRole('button', { name: '重试report.pdf', exact: true }).click();
  await expect(upload.locator('.au-file-receiver__status')).toContainText('上传完成');
  const manual = page.getByRole('region', { name: '手动上传', exact: true });
  await manual
    .locator('input[type="file"]')
    .setInputFiles({ name: 'manual.txt', mimeType: 'text/plain', buffer: Buffer.from('text') });
  await expect(manual.locator('.au-file-receiver__status')).toContainText('等待上传');
  expect(calls).toBe(2);
  await manual.getByRole('button', { name: '开始上传', exact: true }).click();
  await expect(manual.locator('.au-file-receiver__status')).toContainText('上传完成');
  expect(calls).toBe(3);
});

test('undo prevents execution and elapsed time applies the action once', async ({ page }) => {
  await page.clock.install();
  await page.goto(`${docs}undo-action`);
  const demo = page.getByRole('region', { name: '移除与撤销', exact: true });
  await demo.getByRole('button', { name: '移除附件', exact: true }).click();
  await page.clock.fastForward(2000);
  await demo.getByRole('button', { name: '撤销', exact: true }).click();
  await page.clock.fastForward(5000);
  await expect(demo.getByRole('button', { name: '移除附件', exact: true })).toBeVisible();
  await demo.getByRole('button', { name: '移除附件', exact: true }).click();
  await page.clock.fastForward(5000);
  await expect(demo).toContainText('附件已移除');
});

test('async undo action delays the request, preserves failures and retries', async ({ page }) => {
  await page.clock.install();
  let calls = 0;
  await page.route('**/api/files/example', async (route) => {
    calls++;
    await route.fulfill({ status: calls === 1 ? 500 : 204, body: '' });
  });
  await page.goto(`${docs}undo-action`);
  const demo = page.getByRole('region', { name: '异步操作', exact: true });
  await demo.getByRole('button', { name: '删除文件', exact: true }).click();
  expect(calls).toBe(0);
  await page.clock.fastForward(3000);
  await expect(demo.getByRole('alert')).toHaveText('删除失败，请重试');
  await demo.getByRole('button', { name: '重试', exact: true }).click();
  await expect(demo.locator('.au-undo-action__status')).toHaveText('操作完成');
  expect(calls).toBe(2);
});

test('file names and undo notices stay within mobile examples', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${docs}file-receiver`);
  const demo = page.getByRole('region', { name: '添加文件', exact: true });
  await demo.locator('input[type="file"]').setInputFiles({
    name: '很长的附件名称'.repeat(12) + '.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('text'),
  });
  const receiver = demo.locator('.au-file-receiver');
  expect(await receiver.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
    true,
  );
  await expect(receiver.locator('.au-file-receiver__name')).toHaveCSS('text-overflow', 'ellipsis');
  await page.screenshot({ path: '/tmp/auro-file-receiver-mobile.png' });
  await page.goto(`${docs}undo-action`);
  const undo = page.getByRole('region', { name: '移除与撤销', exact: true });
  await undo.getByRole('button', { name: '移除附件', exact: true }).click();
  expect(
    await undo
      .locator('.au-undo-action')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await page.screenshot({ path: '/tmp/auro-undo-action-mobile.png' });
  await undo.getByRole('button', { name: '撤销', exact: true }).click();
});
