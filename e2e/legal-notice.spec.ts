import { expect, test } from '@playwright/test';

test('기존 주소는 현재 게시된 회원 문서로 연결한다', async ({ page }) => {
  await page.route('**/api/v1/legal-documents/current*', route => route.fulfill({
    json: { success: true, data: {
      termsOfService: { id: 5, contentMarkdown: '# 이용약관' },
      privacyPolicy: { id: 6, contentMarkdown: '# 개인정보처리방침' },
    } },
  }));
  for (const suffix of ['', '/terms', '/privacy']) {
    await page.goto('/notices/2026-12-26' + suffix);
    await expect(page).toHaveURL(suffix || '/terms');
    await expect(page.getByRole('heading', { name: suffix === '/privacy' ? '개인정보처리방침' : '이용약관' })).toBeVisible();
  }
});
