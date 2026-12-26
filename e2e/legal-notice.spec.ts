import { expect, test } from '@playwright/test';

const path = '/notices/2026-12-26';

test('공개 공고는 로그인 없이 개정 전후의 고정 원문으로 연결한다', async ({ page }) => {
  await page.route('**/api/v1/legal-documents/*', route => {
    const id = Number(route.request().url().split('/').pop());
    return route.fulfill({ json: { success: true, data: {
      id, effectiveDate: '2026-08-24', documentVersion: '2026-08-24',
      contentMarkdown: '# 문서 ' + id,
    } } });
  });
  await page.goto('/landing');
  const entry = page.getByRole('button', { name: '약관·방침 개정 안내' });
  await entry.scrollIntoViewIfNeeded();
  await expect(page.locator('.landing-footer__inner')).toHaveAttribute('data-landing-reveal', 'visible');
  await entry.click();
  await expect(page).toHaveURL(path);
  await expect(page.getByText('시행일 2027년 1월 26일 00:00 (한국시간)')).toBeVisible();
  for (const [name, id, file] of [
    ['이용약관', 3, 'terms-of-service'],
    ['개인정보처리방침', 4, 'privacy-policy'],
  ] as const) {
    await expect(page.getByRole('link', { name: '개정 ' + name + ' 전문' })).toHaveAttribute(
      'href', 'https://github.com/catchhole-soma/catchhole-backend-java/blob/b9f032d441e4f0da92c962af46a74e5754c773bc/src/main/resources/payment-review/' + file + '.paid.draft.ko.md',
    );
    await page.getByRole('link', { name: '개정 전 ' + name }).click();
    await expect(page.getByRole('heading', { name: '문서 ' + id })).toBeVisible();
    await page.goBack();
  }
});

test('작품 선택에서만 계정별 확인을 저장하고 시행 시각부터 자동 표시를 끝낸다', async ({ page }) => {
  let memberId = 1;
  await page.clock.install({ time: new Date('2026-12-25T23:00:00+09:00') });
  await page.route('**/api/v1/**', route => route.fulfill({ json: {
    success: true, data: route.request().url().endsWith('/auth/me') ? { id: memberId } : [],
  } }));
  await page.addInitScript(() => localStorage.setItem('accessToken', 'mock'));
  const notice = page.getByRole('dialog', { name: '이용약관 및 개인정보처리방침 개정 안내' });
  await page.goto('/works?modal=work-create');
  await expect(page.getByText('작품 선택', { exact: true })).toBeVisible();
  await expect(notice).toHaveCount(0);
  await page.goto('/works');
  await expect(page.getByText('작품 선택', { exact: true })).toBeVisible();
  await expect(notice).toHaveCount(0);
  await page.clock.pauseAt(new Date('2026-12-25T23:59:59+09:00'));
  await page.clock.fastForward(1000);
  await expect(notice).toBeVisible();
  await expect(notice.getByRole('link')).toHaveAttribute('href', path);
  await expect(notice.getByRole('button')).toHaveText('확인');
  await notice.getByRole('button').click();
  await page.clock.resume();
  await page.reload();
  await expect(page.getByText('작품 선택', { exact: true })).toBeVisible();
  await expect(notice).toHaveCount(0);
  memberId = 2;
  await page.reload();
  await expect(notice).toBeVisible();
  await page.clock.pauseAt(new Date('2027-01-25T23:59:59+09:00'));
  await expect(notice).toBeVisible();
  await page.clock.fastForward(1000);
  await expect(notice).toHaveCount(0);
  await page.clock.resume();
  await page.reload();
  await expect(page.getByText('작품 선택', { exact: true })).toBeVisible();
  await expect(notice).toHaveCount(0);
});
