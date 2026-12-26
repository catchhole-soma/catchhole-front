import type { Page } from '@playwright/test';

export function acknowledgedLegalNotice(memberId: number) {
  return ({ page }: { page: Page }) => page.addInitScript(id => {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      localStorage.setItem('catchhole:notice:2026-12-26:' + id, '1');
    }
  }, memberId);
}
