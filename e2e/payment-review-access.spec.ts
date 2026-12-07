import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const pageData = {
  storeId: 'store-authorized', channelKey: 'channel-key-authorized', ready: true,
  purchaseConditions: readFileSync('docs/legal/paid-usage-conditions.draft.ko.md', 'utf8'),
  terms: readFileSync('docs/legal/terms-of-service.paid.draft.ko.md', 'utf8'),
  privacy: readFileSync('docs/legal/privacy-policy.paid.draft.ko.md', 'utf8'),
};
const member = { id: 441, email: 'review@example.com', displayName: '심사 회원', role: 'AUTHOR', status: 'ACTIVE' };
const success = (data: unknown) => ({ success: true, data, error: null });
const forbidden = { success: false, data: null, error: { code: 'AUTH_FORBIDDEN', status: 403 } };

async function setup(page: Page, mode: 'allowed' | 'denied' | 'failure' | 'missing' | 'conflicting' = 'allowed') {
  await page.addInitScript(() => localStorage.setItem('accessToken', 'review-token'));
  await page.route('https://cdn.portone.io/**', route => route.abort());
  await page.route('https://*.portone.io/**', route => route.abort());
  await page.route('https://*.inicis.com/**', route => route.abort());
  await page.route('**/api/v1/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/auth/me')) return route.fulfill({ json: success(member) });
    if (path.endsWith('/payment-reviews/access')) {
      if (mode === 'failure') return route.abort();
      if (mode === 'conflicting') return route.fulfill({ json: { success: false, data: { allowed: true } } });
      return route.fulfill({ json: success(mode === 'missing' ? {} : { allowed: mode === 'allowed' }) });
    }
    if (path.endsWith('/payment-reviews/page')) return route.fulfill({ json: success(pageData) });
    if (path.endsWith('/payment-reviews/history/top-ups')) return route.fulfill({ json: success({ topUps: [] }) });
    return route.fulfill({ json: success([]) });
  });
}

async function fillBuyer(page: Page) {
  await page.getByRole('textbox', { name: '이름', exact: true }).fill('심사 회원');
  await page.getByRole('textbox', { name: '이메일', exact: true }).fill('review@example.com');
  await page.getByRole('textbox', { name: '연락처', exact: true }).fill('010-0000-1234');
  await page.getByRole('checkbox').check();
}

async function switchAccount(page: Page) {
  await page.evaluate(() => {
    const oldValue = localStorage.getItem('accessToken');
    localStorage.setItem('accessToken', 'regular-token');
    window.dispatchEvent(new StorageEvent('storage', { key: 'accessToken', oldValue, newValue: 'regular-token' }));
  });
}

for (const mode of ['denied', 'failure', 'missing', 'conflicting'] as const) {
  test(`${mode}: 일반 회원·조회 실패·불완전 응답은 메뉴와 직접 주소 모두 닫는다`, async ({ page }) => {
    await setup(page, mode);
    let pageRequests = 0;
    page.on('request', request => { if (request.url().endsWith('/payment-reviews/page')) pageRequests++; });
    await page.goto('/works');
    await page.getByRole('button', { name: '사용자 메뉴 열기' }).click();
    await expect(page.getByRole('menuitem', { name: '로그아웃' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: '사용량 충전' })).toHaveCount(0);
    for (const path of ['/billing', '/billing/history', '/billing/terms', '/billing/privacy']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/works$/);
      await expect(page.getByRole('heading', { name: '충전권 선택' })).toHaveCount(0);
    }
    expect(pageRequests).toBe(0);
  });
}

test('허용 회원은 메뉴로 진입해 서버의 구매조건과 두 약관을 확인한다', async ({ page }) => {
  await setup(page);
  await page.goto('/works');
  await page.getByRole('button', { name: '사용자 메뉴 열기' }).click();
  await page.getByRole('menuitem', { name: '사용량 충전' }).click();
  await expect(page).toHaveURL(/\/billing$/);
  await expect(page.getByRole('heading', { name: '충전권 선택' })).toBeVisible();
  await expect(page.getByRole('link', { name: '이용약관 ↗' })).toHaveAttribute('href', '/billing/terms');
  await expect(page.getByRole('link', { name: '개인정보처리방침 ↗' })).toHaveAttribute('href', '/billing/privacy');
  await page.goto('/billing/terms');
  await expect(page.getByRole('heading', { name: '제7조의2(청약철회와 환불)' })).toBeAttached();
  await page.goto('/billing/privacy');
  await expect(page.getByRole('row', { name: /^유료 구매·결제·사용량·환불/ })).toBeAttached();
  await expect(page.locator('[aria-label="법률 문서 게시 정보"]')).toHaveCount(0);
});

test('거래내역에서 서버 잔액·충전·차감·소멸을 확인하고 이전 내역을 더 본다', async ({ page }) => {
  await setup(page);
  await page.route('**/payment-reviews/history/top-ups**', route => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor');
    const purchase = {
      paymentId: 'review-0123456789abcdef0123456789abcdef',
      productName: '기본 충전권',
      paidAt: '2026-12-02T10:00:00',
      expiresAt: '2027-12-02T10:00:00',
      amount: 2900,
      creditedTokens: '4000000',
      expiredTokens: '0',
    };
    return route.fulfill({ json: success(cursor
      ? { topUps: [{
        ...purchase,
        paymentId: 'review-11111111111111111111111111111111',
        productName: '더블 충전권',
        expiresAt: '2026-12-01T10:00:00',
        amount: 4900,
        creditedTokens: '8000000',
        expiredTokens: '100000',
      }] }
      : { topUps: [purchase], nextCursor: 'older' }) });
  });
  await page.route('**/payment-reviews/history*', route => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor');
    const firstDebit = { id: '1', usedAt: '2026-12-04T14:30:00', description: '설정 추출', chargedTokens: '1250.5' };
    const earlierDebit = { id: '2', usedAt: '2026-12-03T09:00:00', description: 'AI 대화', chargedTokens: '95' };
    return route.fulfill({ json: success(cursor
      ? { remainingTokens: '1620075.5', debits: [earlierDebit] }
      : { remainingTokens: '1620075.5', debits: [firstDebit], nextCursor: 'earlier' }) });
  });

  await page.goto('/billing');
  await page.getByRole('link', { name: '거래내역' }).click();
  await expect(page).toHaveURL(/\/billing\/history$/);
  await expect(page.getByRole('heading', { name: '거래내역' })).toBeVisible();
  await expect(page.getByText('1,620,075.5 토큰', { exact: true })).toBeVisible();
  await expect(page.getByRole('row', { name: /2026-12-02.*기본 충전권.*2,900.*4,000,000/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /2026-12-04.*설정 추출.*−1,250.5/ })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 780 });
  await expect(page.getByRole('row', { name: /설정 추출/ })).toBeVisible();
  await expect.poll(() => page.locator('.payment-review').evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0);
  await page.getByRole('button', { name: '충전 내역 더 보기' }).click();
  await expect(page.getByText('미사용 100,000 토큰 소멸')).toBeVisible();
  await expect(page.getByRole('button', { name: '충전 내역 더 보기' })).toHaveCount(0);
  await expect(page.getByRole('row', { name: /AI 대화/ })).toHaveCount(0);
  await page.getByRole('button', { name: '차감 내역 더 보기' }).click();
  await expect(page.getByRole('row', { name: /설정 추출/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /2026-12-03.*AI 대화.*−95/ })).toBeVisible();
  await expect(page.getByRole('button', { name: '차감 내역 더 보기' })).toHaveCount(0);
});

test('실결제 모드에서는 서버 주문으로 열고 승인 확인을 받은 뒤에만 충전을 알린다', async ({ page }) => {
  await setup(page);
  const paymentId = 'review-0123456789abcdef0123456789abcdef';
  await page.route('**/payment-reviews/page', route => route.fulfill({
    json: success({ ...pageData, ready: false, verifiedCheckout: true }),
  }));
  await page.route('**/payment-reviews/top-ups', route => {
    expect(route.request().postDataJSON()).toEqual({ productId: 'basic' });
    return route.fulfill({ json: success({
      paymentId, storeId: 'store-from-order', channelKey: 'channel-key-from-order',
      orderName: '캐치홀 기본 충전권', amount: 2900,
    }) });
  });
  let confirmations = 0;
  await page.route(`**/payment-reviews/top-ups/${paymentId}/confirm`, route => {
    expect(route.request().method()).toBe('POST');
    return route.fulfill({ json: success({ credited: ++confirmations > 1 }) });
  });
  const requests: Record<string, unknown>[] = [];
  await page.exposeFunction('recordCheckout', (request: Record<string, unknown>) => requests.push(request));
  await page.addInitScript(() => {
    Object.assign(window, { PortOne: { requestPayment: async (request: unknown) => {
      await (window as unknown as { recordCheckout: (value: unknown) => Promise<void> }).recordCheckout(request);
      return {};
    } } });
  });
  await page.goto('/billing');
  await fillBuyer(page);
  await page.getByRole('button', { name: '결제창 열기' }).click();
  await expect(page.getByText('아직 충전을 확인하지 못했어요.', { exact: false })).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({
    paymentId, storeId: 'store-from-order', channelKey: 'channel-key-from-order',
    orderName: '캐치홀 기본 충전권', totalAmount: 2900, payMethod: 'CARD',
  });
  await expect(page.getByRole('button', { name: '결제창 열기' })).toBeDisabled();
  await expect(page.getByText('충전이 완료됐어요.', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: '결제 결과 다시 확인' }).click();
  await expect(page.getByText('충전이 완료됐어요.', { exact: true })).toBeVisible();
});

test('거래내역 조회가 실패하면 잔액을 0으로 표시하지 않고 다시 시도할 수 있다', async ({ page }) => {
  await setup(page);
  let failed = true;
  await page.route('**/payment-reviews/history*', route => {
    if (failed) return route.fulfill({ status: 503, json: { success: false, data: null } });
    return route.fulfill({ json: success({ remainingTokens: '0', debits: [] }) });
  });
  await page.goto('/billing/history');
  await expect(page.getByText('거래내역을 불러오지 못했어요.')).toBeVisible();
  await expect(page.getByText('0 토큰', { exact: true })).toHaveCount(0);
  failed = false;
  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect(page.getByText('0 토큰', { exact: true })).toBeVisible();
  await expect(page.getByText('차감 내역이 없어요.')).toBeVisible();
});

test('메뉴 권한이 있어도 보호된 자료 API가 403이면 화면을 노출하지 않는다', async ({ page }) => {
  await setup(page);
  await page.route('**/payment-reviews/page', route => route.fulfill({ status: 403, json: forbidden }));
  await page.goto('/billing');
  await expect(page).toHaveURL(/\/works$/);
  await expect(page.getByRole('heading', { name: '충전권 선택' })).toHaveCount(0);
});

test('결제창 직전 권한이 취소되면 SDK를 호출하지 않는다', async ({ page }) => {
  await setup(page);
  let sdkCalls = 0;
  await page.exposeFunction('recordCheckout', () => sdkCalls++);
  await page.addInitScript(() => {
    Object.assign(window, { PortOne: { requestPayment: () => (window as unknown as { recordCheckout: () => void }).recordCheckout() } });
  });
  await page.goto('/billing');
  await fillBuyer(page);
  await page.route('**/payment-reviews/page', route => route.fulfill({ status: 403, json: forbidden }));
  await page.getByRole('button', { name: '결제창 열기' }).click();
  await expect(page.getByRole('status')).toContainText('결제창을 열지 못했어요');
  expect(sdkCalls).toBe(0);
});

test('계정을 바꾸면 기존 허용 상태·약관 캐시를 다른 회원에게 재사용하지 않는다', async ({ page }) => {
  await setup(page);
  await page.goto('/billing/terms');
  await expect(page.getByRole('heading', { name: '제7조의2(청약철회와 환불)' })).toBeAttached();
  await page.route('**/payment-reviews/access', route => route.fulfill({ json: success({ allowed: false }) }));
  await switchAccount(page);
  await expect(page).toHaveURL(/\/works$/);
  await expect(page.getByRole('heading', { name: '제7조의2(청약철회와 환불)' })).toHaveCount(0);
  await page.getByRole('button', { name: '사용자 메뉴 열기' }).click();
  await expect(page.getByRole('menuitem', { name: '사용량 충전' })).toHaveCount(0);
});

test('이전 계정의 늦은 허용 응답이 와도 새 계정의 접근을 열지 않는다', async ({ page }) => {
  await setup(page);
  let release: () => void = () => {};
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/payment-reviews/access', async route => {
    if (route.request().headers().authorization === 'Bearer review-token') {
      await pending;
      await route.fulfill({ json: success({ allowed: true }) }).catch(() => {});
    } else await route.fulfill({ json: success({ allowed: false }) });
  });
  await page.goto('/billing');
  await expect(page.getByRole('status')).toContainText('페이지를 확인하고 있어요');
  await switchAccount(page);
  release();
  await expect(page).toHaveURL(/\/works$/);
  await expect(page.getByRole('heading', { name: '충전권 선택' })).toHaveCount(0);
});

test('회원 결제창은 새로 조회한 서버 채널과 상품 금액만 사용한다', async ({ page }) => {
  await setup(page);
  const requests: Record<string, unknown>[] = [];
  await page.exposeFunction('recordCheckout', (request: Record<string, unknown>) => requests.push(request));
  await page.addInitScript(() => {
    Object.assign(window, { PortOne: { requestPayment: (request: unknown) => {
      (window as unknown as { recordCheckout: (value: unknown) => void }).recordCheckout(request);
      return Promise.resolve({ code: 'FAILURE_TYPE_CANCEL' });
    } } });
  });
  await page.goto('/billing?product=double');
  await fillBuyer(page);
  await page.getByRole('button', { name: '결제창 열기' }).click();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]).toMatchObject({ storeId: 'store-authorized', channelKey: 'channel-key-authorized', totalAmount: 4900 });
  await expect(page.getByRole('status')).toContainText('결제창을 닫았어요');
});


test('결제창 재조회가 실패 envelope면 남은 data가 있어도 SDK를 호출하지 않는다', async ({ page }) => {
  await setup(page);
  let sdkCalls = 0;
  await page.exposeFunction('recordCheckout', () => sdkCalls++);
  await page.addInitScript(() => {
    Object.assign(window, { PortOne: { requestPayment: () => (window as unknown as { recordCheckout: () => void }).recordCheckout() } });
  });
  await page.goto('/billing');
  await fillBuyer(page);
  await page.route('**/payment-reviews/page', route => route.fulfill({ json: { success: false, data: pageData } }));
  await page.getByRole('button', { name: '결제창 열기' }).click();
  await expect(page.getByRole('status')).toContainText('결제창을 열지 못했어요');
  expect(sdkCalls).toBe(0);
});

test('결제창 권한을 다시 확인하는 동안 화면을 떠나면 요청을 취소한다', async ({ page }) => {
  await setup(page);
  await page.goto('/billing');
  await fillBuyer(page);
  let release: () => void = () => {};
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/payment-reviews/page', async route => {
    await pending;
    await route.fulfill({ json: success(pageData) }).catch(() => {});
  });
  const requestStarted = page.waitForRequest('**/payment-reviews/page');
  await page.getByRole('button', { name: '결제창 열기' }).click();
  await requestStarted;
  const cancelled = page.waitForEvent('requestfailed', request => request.url().endsWith('/payment-reviews/page'));
  await page.getByRole('link', { name: '내 작품으로' }).click();
  await cancelled;
  release();
  await expect(page).toHaveURL(/\/works$/);
});
