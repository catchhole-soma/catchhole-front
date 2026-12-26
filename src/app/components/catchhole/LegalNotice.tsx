import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { getMeOptions } from '../../api/generated/@tanstack/react-query.gen';
import { ProductBrand } from './ui-v2/ProductBrand';
import './legal-notice.css';

export const legalNoticePath = '/notices/2026-12-26';
const title = '이용약관 및 개인정보처리방침 개정 안내';
const effectiveDate = '2027년 1월 26일 00:00 (한국시간)';
// 공고 시점의 공개 원문을 고정해 이후 게시본이 바뀌어도 같은 문서로 연결한다.
const revision = 'https://github.com/catchhole-soma/catchhole-backend-java/blob/b9f032d441e4f0da92c962af46a74e5754c773bc/src/main/resources/payment-review';

export function LegalNoticePage() {
  return (
    <div className="legal-page theme-v2">
      <header className="legal-page__header">
        <ProductBrand compact />
        <Link className="legal-page__back" to="/landing">홈으로</Link>
      </header>
      <main className="legal-page__main">
        <article className="legal-document">
          <div className="legal-document__meta">
            <span>공고일 2026년 12월 26일</span>
            <span>시행일 {effectiveDate}</span>
          </div>
          <div className="legal-document-markdown">
            <h1>{title}</h1>
            <p>유료 충전권을 구매할 때는 <Link to="/billing/published">구매 시점의 유료 충전 약관·구매조건·개인정보처리방침</Link>을 별도로 확인해 주세요.</p>
            <h2>2026년 12월 26일 공고 내용</h2>
            <p>선택형 AI 사용량 충전권 도입을 준비하면서 구매·환불 조건과 결제에 필요한 개인정보 처리 내용을 안내합니다. 공고 게시 당시 일반 판매는 시작하지 않았습니다.</p>
            <nav className="legal-notice-links" aria-label="개정 전후 문서 전문">
              <strong>개정 전 · 2026년 8월 24일 시행</strong>
              <Link to={legalNoticePath + '/terms'}>개정 전 이용약관</Link>
              <Link to={legalNoticePath + '/privacy'}>개정 전 개인정보처리방침</Link>
              <strong>개정 후 · 2027년 1월 26일 시행</strong>
              <a href={revision + '/terms-of-service.paid.draft.ko.md'}>개정 이용약관 전문</a>
              <a href={revision + '/privacy-policy.paid.draft.ko.md'}>개정 개인정보처리방침 전문</a>
            </nav>
            <h2>주요 변경 내용</h2>
            <p>이용약관 제2조·제7조·제7조의2·제11조. 기본 충전권은 2,900원에 400만 토큰, 더블 충전권은 4,900원에 800만 토큰을 지급합니다. 직접 구매한 경우에만 한 번 결제합니다. 무료 토큰부터 차감하며, 유료 토큰은 먼저 만료되는 구매분부터 사용합니다. 구매분은 결제일부터 12개월간 사용할 수 있고, 기간이 끝나면 미사용 토큰은 소멸합니다. 미성년자의 구매에는 법정대리인 동의가 필요합니다.</p>
            <p>계약내용을 받은 날부터 7일 이내에 청약철회할 수 있습니다. 토큰을 더 늦게 받으면 지급일부터 계산합니다. 미사용 구매분은 전액, 일부 사용한 구매분은 남은 유료 토큰 비율에 따라 수수료 없이 환불합니다. 환불을 요청하면 3영업일 이내에 원결제 카드 취소·환급 조치를 합니다. 서비스 종료 시 잔여 유료분을 자동 환불하며 탈퇴 시에도 잔여 유료분을 환불합니다.</p>
            <p>개인정보처리방침 제2조·제3조·제6조·제9조. 가입 방식에 따른 이메일 또는 휴대전화 인증을 명시합니다. 유료 구매 시 구매자 이름·이메일·연락처, 주문·결제 식별값, 구매조건 확인과 사용량·환불 내역을 처리합니다. 코리아포트원과 KG이니시스에 결제 연동 및 승인·취소 업무를 맡깁니다. 카드 인증정보는 결제사업자가 결제창에서 직접 처리합니다. 표시·광고 기록은 6개월, 계약·청약철회와 대금결제·공급 기록은 5년, 소비자 불만·분쟁 기록은 3년간 보관합니다. 탈퇴 후에는 법정 보관이 필요한 거래 기록을 분리 보관합니다.</p>
            <p>이용약관 제5조·제8조·제15조. 연락처 인증 방식에 이메일을 명시하고, 무료 베타에서 안내하던 원고 백업과 서비스 제공의 보증 범위를 개정 후 서비스에 적용합니다.</p>
            <h2>시행 및 문의</h2>
            <p>변경 약관은 시행일 이후 이용에 적용합니다. 변경에 동의하지 않는 회원은 시행일 전에 이용계약을 해지할 수 있습니다.</p>
            <p>문의·환불 신청은 <a href="mailto:aicatchhole@gmail.com">aicatchhole@gmail.com</a> 또는 <a href="tel:07080272690">070-8027-2690</a>(평일 10:00~18:00)에서 받습니다.</p>
          </div>
        </article>
      </main>
    </div>
  );
}

const acknowledged = new Set<string>();

function hasAcknowledged(key: string) {
  try {
    return acknowledged.has(key) || localStorage.getItem(key) === '1';
  } catch {
    return acknowledged.has(key);
  }
}

function NoticeDialog({ storageKey }: { storageKey: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(() => !hasAcknowledged(storageKey));

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  function acknowledge() {
    acknowledged.add(storageKey);
    setVisible(false);
    try {
      localStorage.setItem(storageKey, '1');
    } catch {
      // 저장소 접근이 제한된 환경에서는 현재 탭에서만 확인 상태를 유지한다.
    }
  }

  if (!visible) return null;
  return (
    <dialog className="legal-notice-dialog theme-v2" ref={dialog} aria-labelledby="legal-notice-title"
      onCancel={() => setVisible(false)}>
      <h2 id="legal-notice-title">{title}</h2>
      <p>시행일 {effectiveDate}</p>
      <p>회원 약관과 개인정보처리방침에 충전권 구매·환불 조건과 결제 관련 개인정보 처리 내용이 추가됩니다. 유료 충전권 구매 시에는 별도 구매조건을 확인해 주세요.</p>
      <p>변경에 동의하지 않으면 시행일 전에 이용계약을 해지할 수 있습니다. 확인 버튼은 공지를 닫으며 약관 동의로 처리되지 않습니다.</p>
      <div>
        <a href={legalNoticePath} target="_blank" rel="noopener noreferrer">공고 전문 보기 (새 창)</a>
        <button type="button" onClick={acknowledge}>확인</button>
      </div>
    </dialog>
  );
}

const publishedAt = Date.parse('2026-12-26T00:00:00+09:00');
const effectiveAt = Date.parse('2027-01-26T00:00:00+09:00');

function isNoticeActive(now: number) {
  return publishedAt <= now && now < effectiveAt;
}

function useNoticeWindow() {
  const [active, setActive] = useState(() => isNoticeActive(Date.now()));
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const now = Date.now();
      setActive(isNoticeActive(now));
      const next = now < publishedAt ? publishedAt : effectiveAt;
      // 브라우저 타이머의 최대 지연 시간보다 긴 공고 기간은 나누어 예약한다.
      if (now < next) timer = window.setTimeout(refresh, Math.min(next - now, 2 ** 31 - 1));
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);
  return active;
}

export function MemberLegalNotice() {
  const active = useNoticeWindow();
  const member = useQuery({ ...getMeOptions(), staleTime: 60_000, retry: false });
  const memberId = member.data?.data?.id;
  if (!memberId || !active) return null;
  const storageKey = 'catchhole:notice:2026-12-26:' + memberId;
  return <NoticeDialog key={storageKey} storageKey={storageKey} />;
}
