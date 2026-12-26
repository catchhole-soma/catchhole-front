import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { acknowledgedLegalNotice } from './fixtures/acknowledged-legal-notice';

test.beforeEach(acknowledgedLegalNotice(441));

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
      return route.fulfill({ json: success(mode === 'missing' ? {} : { allowed: mode === 'allowed', purchaseAllowed: mode === 'allowed', historyAllowed: mode === 'allowed' }) });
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

for (const immediate of [false, true]) {
  test(`실결제 모드 (${immediate ? '즉시 확인' : '재확인'})에서는 서버 주문으로 열고 승인 확인을 받은 뒤에만 충전을 알린다`, async ({ page }) => {
    await setup(page);
    const paymentId = 'review-0123456789abcdef0123456789abcdef';
    await page.route('**/payment-reviews/page', route => route.fulfill({
      json: success({ ...pageData, ready: false, verifiedCheckout: true, consentVersion: "v1" }),
    }));
    await page.route('**/payment-reviews/top-ups', route => {
      expect(route.request().postDataJSON()).toEqual({ productId: 'basic', requestId: expect.stringMatching(/^[a-f0-9-]{36}$/), consentVersion: 'v1', acceptedTerms: true });
      return route.fulfill({ json: success({
        paymentId, storeId: 'store-from-order', channelKey: 'channel-key-from-order',
        orderName: '캐치홀 기본 충전권', amount: 2900,
      }) });
    });
    let confirmations = 0;
    await page.route(`**/payment-reviews/top-ups/${paymentId}/confirm`, route => {
      expect(route.request().method()).toBe('POST');
      const credited = ++confirmations > 1 || immediate;
      return route.fulfill({ json: success({ credited, status: credited ? 'CREDITED' : 'PENDING' }) });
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
    if (!immediate) {
      await expect(page).toHaveURL(new RegExp('/billing.*paymentId=' + paymentId));
      await expect(page.getByText('아직 충전을 확인하지 못했어요.', { exact: false })).toBeVisible();
      await expect(page.getByRole('button', { name: '결제창 열기' })).toBeDisabled();
      await expect(page.getByText('충전이 완료됐어요.', { exact: true })).toHaveCount(0);
      await page.getByRole('button', { name: '결제 결과 다시 확인' }).click();
    }
    await expect(page).toHaveURL(/\/works$/);
    expect(confirmations).toBe(immediate ? 1 : 2);
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      paymentId, storeId: 'store-from-order', channelKey: 'channel-key-from-order',
      orderName: '캐치홀 기본 충전권', totalAmount: 2900, payMethod: 'CARD',
    });
    await expect(page.getByText('충전이 완료됐어요.', { exact: true })).toBeVisible();
  });
}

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
  expect(requests[0].paymentId).toMatch(/^test-[0-9a-f]{32}$/);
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

test('심사 계정은 실판매가 닫혀도 TEST 결제창을 다시 열 수 있다', async ({ page }) => {
  await setup(page);
  await page.route('**/payment-reviews/access', route => route.fulfill({
    json: success({ allowed: true, historyAllowed: true, purchaseAllowed: false }),
  }));
  await page.route('**/payment-reviews/page', route => route.fulfill({
    json: success({ ...pageData, ready: true, verifiedCheckout: false, consentVersion: 'published-v1' }),
  }));
  await page.goto('/works');
  await page.getByRole('button', { name: '사용자 메뉴 열기' }).click();
  await page.getByRole('menuitem', { name: '사용량 충전' }).click();
  await fillBuyer(page);
  await expect(page.getByRole('button', { name: '결제창 열기' })).toBeEnabled();
  await page.reload();
  await expect(page.getByRole('heading', { name: '충전권 선택' })).toBeVisible();
});

test('판매 종료 후에는 거래내역과 환불 상태에 다시 접근한다', async ({ page }) => {
  await setup(page);
  const paymentId = 'review-0123456789abcdef0123456789abcdef';
  await page.route('**/payment-reviews/access', route => route.fulfill({
    json: success({ allowed: true, historyAllowed: true, purchaseAllowed: false }),
  }));
  await page.route('**/payment-reviews/page', route => route.fulfill({
    json: success({ ...pageData, ready: false, verifiedCheckout: false }),
  }));
  await page.route('**/payment-reviews/history', route => route.fulfill({
    json: success({ remainingTokens: '0', debits: [] }),
  }));
  await page.route('**/payment-reviews/history/top-ups', route => route.fulfill({
    json: success({ topUps: [{
      paymentId, amount: 2900, creditedTokens: '4000000', expiredTokens: '0', productName: '기본 충전권',
      paidAt: '2026-12-02T10:00:00', expiresAt: '2027-12-02T10:00:00',
    }] }),
  }));
  let status = 'AVAILABLE';
  let submissions = 0;
  await page.route('**/payment-reviews/top-ups/*/refund', route => {
    if (route.request().method() === 'POST') {
      expect(route.request().postDataJSON()).toEqual({ expectedAmount: 725, expectedTokens: 1000000 });
      submissions++;
      status = 'PROCESSING';
    }
    const completed = status === 'COMPLETED';
    return route.fulfill({ json: success({
      paymentId, status, amount: 725, tokens: 1000000, cancelledAmount: completed ? 725 : 0,
      recoveredTokens: completed ? 1000000 : 0,
    }) });
  });
  await page.goto('/works');
  await page.getByRole('button', { name: '사용자 메뉴 열기' }).click();
  await page.getByRole('menuitem', { name: '거래내역' }).click();
  await expect(page).toHaveURL(/\/billing\/history$/);
  await page.getByRole('button', { name: '환불 정보' }).click();
  await expect(page.getByText('환불 가능액 725원 · 회수 예정 1,000,000 토큰')).toBeVisible();
  await page.getByRole('button', { name: '환불 신청' }).click();
  expect(submissions).toBe(0);
  await page.getByRole('button', { name: '환불 확정' }).click();
  await expect(page.getByText('환불 처리 중')).toBeVisible();
  status = 'COMPLETED';
  await page.goto('/billing');
  await page.getByRole('button', { name: '환불 정보' }).click();
  await expect(page.getByText('환불 완료')).toBeVisible();
  await expect(page.getByText('누적 카드 취소 725원 · 회수 1,000,000 토큰')).toBeVisible();
  expect(submissions).toBe(1);
});

test('비로그인 공개 약관에서 서버 게시본 세 문서와 버전을 확인한다', async ({ page }) => {
  await page.route('**/payment-reviews/terms', route => route.fulfill({
    json: success({ terms: '# 이용약관 게시본', purchaseConditions: '# 구매조건 게시본',
      privacy: '# 개인정보처리방침 게시본', consentVersion: 'v1' }),
  }));
  await page.goto('/billing/published');
  await expect(page.getByText('이용약관 및 구매조건 버전 v1')).toBeVisible();
  for (const name of ['이용약관 게시본', '구매조건 게시본', '개인정보처리방침 게시본']) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
});

test('주문 응답을 받지 못한 경우 동일한 UUID로 재시도한다', async ({ page }) => {
  await setup(page);
  await page.route('**/payment-reviews/page', route => route.fulfill({
    json: success({ ...pageData, ready: false, verifiedCheckout: true, consentVersion: 'v1' }),
  }));
  const requests: unknown[] = [];
  await page.route('**/payment-reviews/top-ups', route => {
    requests.push(route.request().postDataJSON());
    return route.abort();
  });
  await page.goto('/billing');
  await fillBuyer(page);
  const button = page.getByRole('button', { name: '결제창 열기' });
  await button.click();
  await expect(page.getByText(/같은 요청으로 다시 시도/)).toBeVisible();
  await button.click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toEqual(requests[0]);
});

for (const result of [
  { status: 'CREDITED', credited: false },
  { status: 'PENDING', credited: true },
  { status: 'CREDITED', credited: 'true' },
  null,
]) {
  test(`충전 확정이 없는 응답은 결제 화면에서 재확인한다 (${JSON.stringify(result)})`, async ({ page }) => {
    await setup(page);
    await page.route('**/payment-reviews/top-ups/*/confirm', route =>
      result ? route.fulfill({ json: success(result) }) : route.abort());
    await page.goto('/billing?paymentId=review-0123456789abcdef0123456789abcdef');
    await expect(page.getByText(/아직 충전을 확인하지 못했어요/)).toBeVisible();
    await expect(page).toHaveURL(/\/billing\?paymentId=/);
    await fillBuyer(page);
    await expect(page.getByRole('button', { name: '결제창 열기' })).toBeDisabled();
    await expect(page.getByRole('button', { name: '결제 결과 다시 확인' })).toBeVisible();
  });
}

for (const status of ['CANCELLED', 'REVIEW'] as const) {
  test(`판매 중단 뒤 결제 복귀에서 ${status} 결과를 표시한다`, async ({ page }) => {
    await setup(page);
    await page.route('**/payment-reviews/access', route => route.fulfill({
      json: success({ allowed: true, historyAllowed: true, purchaseAllowed: false }),
    }));
    await page.route('**/payment-reviews/page', route => route.fulfill({
      json: success({ ...pageData, ready: false, verifiedCheckout: false }),
    }));
    await page.route('**/payment-reviews/top-ups/*/confirm', route => route.fulfill({
      json: success({ status, credited: false }),
    }));
    await page.goto('/billing?paymentId=review-0123456789abcdef0123456789abcdef');
    await expect(page.getByText(status === 'REVIEW' ? /결제 확인이 필요해요/ : /결제가 취소됐어요/)).toBeVisible();
    await expect(page.getByRole('button', { name: '결제창 열기' })).toBeDisabled();
  });
}

test('결제 직전 게시본이 바뀌면 동의를 다시 받기 전까지 주문을 생성하지 않는다', async ({ page }) => {
  await setup(page);
  let version = 'v1';
  await page.route('**/payment-reviews/page', route => route.fulfill({
    json: success({ ...pageData, ready: false, verifiedCheckout: true, consentVersion: version }),
  }));
  let orders = 0;
  await page.route('**/payment-reviews/top-ups', route => {
    orders++;
    return route.abort();
  });
  await page.goto('/billing');
  await fillBuyer(page);
  version = 'v2';
  await page.getByRole('button', { name: '결제창 열기' }).click();
  await expect(page.getByRole('button', { name: '화면 새로고침' })).toBeVisible();
  await page.reload();
  await expect(page.getByText('이용약관 및 구매조건 버전 v2')).toBeVisible();
  await expect(page.getByRole('checkbox')).not.toBeChecked();
  expect(orders).toBe(0);
});

test('심사 채널로 전환된 뒤에도 LIVE 주문만 승인 상태를 조회한다', async ({ page }) => {
  await setup(page);
  await page.route('**/payment-reviews/access', route => route.fulfill({
    json: success({ allowed: true, historyAllowed: true, purchaseAllowed: false }),
  }));
  const confirmations: string[] = [];
  await page.route('**/payment-reviews/top-ups/*/confirm', route => {
    confirmations.push(route.request().url());
    return route.fulfill({ json: success({ status: 'CREDITED', credited: true }) });
  });
  const suffix = '0123456789abcdef0123456789abcdef';
  await page.goto('/billing?paymentId=test-' + suffix + '&code=FAILURE_TYPE_CANCEL');
  await expect(page.getByText(/결제창을 닫았어요/)).toBeVisible();
  expect(confirmations).toHaveLength(0);
  await page.goto('/billing?paymentId=review-' + suffix);
  await expect(page).toHaveURL(/\/works$/);
  await expect(page.getByText('충전이 완료됐어요.')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/billing\?paymentId=test-/);
  await expect(page.getByText(/결제창을 닫았어요/)).toBeVisible();
  expect(confirmations).toHaveLength(1);
});

test('실결제창을 닫으면 미확정 주문을 다시 시도할 수 있고 서버 확정 결과가 우선한다', async ({ page }) => {
  await setup(page);
  await page.route('**/payment-reviews/page', route => route.fulfill({
    json: success({ ...pageData, ready: false, verifiedCheckout: true, consentVersion: 'v1' }),
  }));
  const statuses = ['PENDING', 'CREDITED', 'CANCELLED', 'REVIEW'];
  const messages = ['결제창을 닫았어요', '충전이 완료됐어요', '결제가 취소됐어요', '결제 확인이 필요해요'];
  let confirmations = 0;
  await page.route('**/payment-reviews/top-ups/*/confirm', route => {
    const status = statuses[confirmations++];
    return route.fulfill({ json: success({ status, credited: status === 'CREDITED' }) });
  });
  for (const [index, message] of messages.entries()) {
    await page.goto('/billing?paymentId=review-0123456789abcdef0123456789abcdef&code=FAILURE_TYPE_CANCEL');
    await expect(page).toHaveURL(index === 1 ? /\/works$/ : /\/billing\?paymentId=/);
    await expect(page.getByText(message, { exact: false })).toBeVisible();
    if (index === 0) {
      await fillBuyer(page);
      await expect(page.getByRole('button', { name: '결제창 열기' })).toBeEnabled();
    }
  }
  expect(confirmations).toBe(4);
});

for (const date of ['2027-01-25T23:59:59+09:00', '2027-01-26T00:00:00+09:00']) {
  test('일반 회원 충전 및 게시본 연결 ' + date, async ({ page }) => {
    await page.clock.setFixedTime(new Date(date));
    await setup(page);
    const bundle = { ...pageData, ready: false, verifiedCheckout: true, consentVersion: 'v1' };
    await page.route('**/payment-reviews/page', route => route.fulfill({ json: success(bundle) }));
    await page.route('**/payment-reviews/terms', route => route.fulfill({ json: success(bundle) }));
    await page.goto('/works');
    await page.getByRole('button', { name: '사용자 메뉴 열기' }).click();
    await page.getByRole('menuitem', { name: '사용량 충전' }).click();
    await expect(page.getByRole('button', { name: '결제창 열기' })).toBeDisabled();
    await expect(page.getByRole('checkbox')).toHaveAccessibleName(/1회 결제에 동의/);
    for (const [name, doc] of [['이용약관', 'terms'], ['개인정보처리방침', 'privacy']]) {
      const link = page.getByRole('link', { name: name + ' ↗' });
      await expect(link).toHaveAttribute('href', '/billing/published?document=' + doc + '&version=v1');
    }
    await page.getByRole('checkbox').check();
    await expect(page.getByRole('button', { name: '결제창 열기' })).toBeEnabled();
  });
}

test('비회원은 유료 거래 개인정보처리방침만 직접 열고 변경된 버전은 차단한다', async ({ page }) => {
  await page.route('**/payment-reviews/terms', route => route.fulfill({
    json: success({ ...pageData, consentVersion: 'v2' }),
  }));
  await page.goto('/billing/published?document=privacy');
  await expect(page.getByRole('heading', { name: /개인정보처리방침/ }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: '사용량 충전권 구매조건' })).toHaveCount(0);
  await page.goto('/billing/published?document=privacy&version=v1');
  await expect(page.getByRole('status')).toContainText('새로고침');
});

test('구매 권한이 없으면 페이지가 결제 가능으로 응답해도 거래내역만 연다', async ({ page }) => {
  await setup(page);
  await page.route('**/payment-reviews/access', route => route.fulfill({
    json: success({ allowed: true, purchaseAllowed: false, historyAllowed: true }),
  }));
  await page.route('**/payment-reviews/page', route => route.fulfill({
    json: success({ ...pageData, verifiedCheckout: true, consentVersion: 'v1' }),
  }));
  await page.goto('/billing');
  await expect(page).toHaveURL(/\/billing\/history$/);
  await expect(page.getByRole('button', { name: '결제창 열기' })).toHaveCount(0);
});
