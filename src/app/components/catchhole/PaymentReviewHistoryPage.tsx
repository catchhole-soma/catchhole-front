import { Fragment, useState } from 'react';
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useOutletContext } from 'react-router';
import { getPaymentReviewHistoryQueryKey, getPaymentReviewTopUpsQueryKey } from '../../api/generated/@tanstack/react-query.gen';
import { getPaymentReviewHistory, getPaymentReviewTopUps, getPaymentReviewRefund, requestPaymentReviewRefund } from '../../api/generated/sdk.gen';
import type { RefundResponse } from '../../api/generated/types.gen';
import { privateImageSessionEpoch, usePrivateImageSession } from '../../lib/private-image-session';
import { BusinessInfo } from './BusinessInfo';
import { ProductBrand } from './ui-v2/ProductBrand';
import './payment-review.css';

function formatTokens(value: string) {
  const [whole, fraction] = value.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction ? `${grouped}.${fraction}` : grouped;
}

function HistoryTime({ value }: { value: string }) {
  return <time dateTime={value}>{value.slice(0, 16).replace('T', ' ')}</time>;
}

const refundStatus = {
  AVAILABLE: '환불 가능',
  UNAVAILABLE: '환불 가능한 잔액이 없어요.',
  BUSY: '사용 중인 토큰이 있어요. 작업이 끝난 뒤 다시 확인해 주세요.',
  PROCESSING: '환불 처리 중',
  COMPLETED: '환불 완료',
  REVIEW: '확인 필요 · 고객센터에 문의해 주세요.',
  FAILED: '환불 실패 · 다시 신청할 수 있어요.',
};

function readRefund(data: RefundResponse | undefined, paymentId: string) {
  if (!data?.status || data.paymentId !== paymentId || typeof data.amount !== 'number'
    || typeof data.tokens !== 'number' || typeof data.cancelledAmount !== 'number'
    || typeof data.recoveredTokens !== 'number') throw new Error('환불 정보 확인 실패');
  return { ...data, amount: data.amount, tokens: data.tokens, cancelledAmount: data.cancelledAmount,
    recoveredTokens: data.recoveredTokens, status: data.status };
}

function RefundPanel({ paymentId, onChange }: { paymentId: string; onChange: () => void }) {
  const epoch = usePrivateImageSession();
  const [confirming, setConfirming] = useState(false);
  const quote = useQuery({
    queryKey: ['payment-review-refund', epoch, paymentId],
    queryFn: async ({ signal }) => {
      const { data } = await getPaymentReviewRefund({ path: { paymentId }, signal, cache: 'no-store' });
      if (!data?.success || data.data?.paymentId !== paymentId) throw new Error('환불 정보 조회 실패');
      return readRefund(data.data, paymentId);
    },
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const submit = useMutation({
    mutationFn: async (current: ReturnType<typeof readRefund>) => {
      if (privateImageSessionEpoch() !== epoch) throw new Error('세션 변경');
      const { data } = await requestPaymentReviewRefund({
        path: { paymentId },
        body: { expectedAmount: current.amount, expectedTokens: current.tokens },
      });
      if (!data?.success || data.data?.paymentId !== paymentId) throw new Error('환불 신청 확인 필요');
      return readRefund(data.data, paymentId);
    },
    retry: false,
    onSettled: async () => {
      if (privateImageSessionEpoch() !== epoch) return;
      setConfirming(false);
      await quote.refetch();
      onChange();
    },
  });
  const result = quote.data;
  const status = result?.status;
  const canRequest = result && (status === 'AVAILABLE' || status === 'FAILED')
    && result.amount > 0 && result.tokens > 0 && !quote.isFetching && !quote.isError && !submit.isPending;
  return (
    <div className="payment-review__refund">
      <div role="status">
        {submit.isPending ? '환불 접수 중…' : quote.isFetching ? '환불 정보를 확인하고 있어요.'
          : quote.isError ? '환불 정보를 불러오지 못했어요.' : status && refundStatus[status]}
        {submit.isError && <p>신청 결과를 확인해 주세요. 잔액이 바뀌었다면 새 금액으로 다시 신청할 수 있어요.</p>}
      </div>
      {result && (
        <>
          {result.cancelledAmount > 0 && (
            <p>누적 카드 취소 {result.cancelledAmount.toLocaleString('ko-KR')}원 · 회수 {formatTokens(String(result.recoveredTokens))} 토큰</p>
          )}
          {(canRequest || status === 'BUSY' || status === 'PROCESSING') && (
            <p>{status === 'PROCESSING' ? '신청 금액' : '환불 가능액'} {result.amount.toLocaleString('ko-KR')}원 · 회수 예정 {formatTokens(String(result.tokens))} 토큰</p>
          )}
        </>
      )}
      {canRequest && (confirming ? (
        <>
          <p>결제한 카드로 환불하고 위 토큰을 회수할까요?</p>
          <button type="button" className="payment-review__reload" onClick={() => submit.mutate(result)}>환불 확정</button>
          <button type="button" className="payment-review__reload" onClick={() => setConfirming(false)}>취소</button>
        </>
      ) : (
        <button type="button" className="payment-review__reload" onClick={() => setConfirming(true)}>환불 신청</button>
      ))}
      {!confirming && !submit.isPending && (
        <button type="button" className="payment-review__reload" disabled={quote.isFetching}
          onClick={() => { submit.reset(); void quote.refetch(); onChange(); }}>환불 상태 다시 확인</button>
      )}
    </div>
  );
}

export function PaymentReviewHistoryPage() {
  const epoch = usePrivateImageSession();
  const purchaseAllowed = useOutletContext<boolean>();
  const [expanded, setExpanded] = useState<string | null>(null);
  const history = useInfiniteQuery({
    queryKey: [{ ...getPaymentReviewHistoryQueryKey()[0], tags: [`payment-review-history:${epoch}`] }],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam, signal }) => {
      const { data } = await getPaymentReviewHistory({
        query: pageParam ? { cursor: pageParam } : undefined,
        signal,
      });
      if (data?.success !== true || !data.data) throw new Error('거래내역 조회에 실패했습니다.');
      return data.data;
    },
    getNextPageParam: page => page.nextCursor ?? undefined,
    gcTime: 0,
    retry: false,
  });
  const topUps = useInfiniteQuery({
    queryKey: [{ ...getPaymentReviewTopUpsQueryKey()[0], tags: [`payment-review-top-ups:${epoch}`] }],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam, signal }) => {
      const { data } = await getPaymentReviewTopUps({
        query: pageParam ? { cursor: pageParam } : undefined,
        signal,
      });
      if (data?.success !== true || !data.data) throw new Error('충전 내역 조회에 실패했습니다.');
      return data.data;
    },
    getNextPageParam: page => page.nextCursor ?? undefined,
    gcTime: 0,
    retry: false,
  });
  const pages = history.data?.pages;
  const balance = pages?.[pages.length - 1]?.remainingTokens;
  const debits = pages?.flatMap(page => page.debits) ?? [];
  const purchases = topUps.data?.pages.flatMap(page => page.topUps) ?? [];

  return (
    <div className="payment-review theme-v2">
      <header className="payment-review__header">
        <ProductBrand compact />
        <Link to={purchaseAllowed ? '/billing' : '/works'}><ArrowLeft size={16} /> {purchaseAllowed ? '사용량 충전으로' : '내 작품으로'}</Link>
      </header>
      <main className="payment-review__main">
        <div className="payment-review__intro"><h1>거래내역</h1></div>
        {history.isPending && <p className="payment-review__status" role="status">거래내역을 불러오고 있어요.</p>}
        {!pages && history.isError && (
          <div>
            <p className="payment-review__status" role="status">거래내역을 불러오지 못했어요.</p>
            <button type="button" className="payment-review__reload" onClick={() => void history.refetch()}>다시 시도</button>
          </div>
        )}
        {balance !== undefined && (
          <section className="payment-review__history-balance" aria-labelledby="history-balance-title">
            <h2 id="history-balance-title">지금 쓸 수 있는 토큰</h2>
            <strong>{formatTokens(balance)} 토큰</strong>
          </section>
        )}
        <section className="payment-review__history-section" aria-labelledby="history-top-ups-title">
          <h2 id="history-top-ups-title">충전 내역</h2>
          {topUps.isPending && <p role="status">충전 내역을 불러오고 있어요.</p>}
          {!topUps.data && topUps.isError && (
            <div>
              <p role="status">충전 내역을 불러오지 못했어요.</p>
              <button type="button" className="payment-review__reload" onClick={() => void topUps.refetch()}>
                충전 내역 다시 시도
              </button>
            </div>
          )}
          {topUps.data && (purchases.length === 0 ? <p>충전 내역이 없어요.</p> : (
            <table className="payment-review__history-table">
              <thead>
                <tr><th scope="col">충전 일시</th><th scope="col">상품</th><th scope="col">결제 금액</th><th scope="col">충전량</th></tr>
              </thead>
              <tbody>
                {purchases.map(purchase => (
                  <Fragment key={purchase.paymentId}>
                  <tr>
                    <td><HistoryTime value={purchase.paidAt} /></td>
                    <td>
                      {purchase.productName}
                      <small className="payment-review__history-expiry">
                        <HistoryTime value={purchase.expiresAt} />까지 사용
                        {purchase.expiredTokens !== '0' && (
                          <span>미사용 {formatTokens(purchase.expiredTokens)} 토큰 소멸</span>
                        )}
                      </small>
                    </td>
                    <td>{purchase.amount.toLocaleString('ko-KR')}원</td>
                    <td>
                      +{formatTokens(purchase.creditedTokens)} 토큰
                      <button className="payment-review__reload" type="button" aria-expanded={expanded === purchase.paymentId}
                        onClick={() => setExpanded(expanded === purchase.paymentId ? null : purchase.paymentId)}>
                        환불 정보
                      </button>
                    </td>
                  </tr>
                  {expanded === purchase.paymentId && (
                    <tr>
                      <td colSpan={4}>
                        <RefundPanel paymentId={purchase.paymentId} onChange={() => {
                          void history.refetch();
                          void topUps.refetch();
                        }} />
                      </td>
                    </tr>
                  )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          ))}
          {topUps.isFetchNextPageError && <p role="status">이전 충전 내역을 불러오지 못했어요.</p>}
          {topUps.hasNextPage && (
            <button type="button" className="payment-review__reload" disabled={topUps.isFetching}
              onClick={() => void topUps.fetchNextPage()}>
              {topUps.isFetchingNextPage ? '불러오는 중…' : '충전 내역 더 보기'}
            </button>
          )}
        </section>
        {pages && (
          <section className="payment-review__history-section" aria-labelledby="history-debits-title">
            <h2 id="history-debits-title">차감 내역</h2>
            {debits.length === 0 ? <p>차감 내역이 없어요.</p> : (
              <table className="payment-review__history-table">
                <thead>
                  <tr><th scope="col">이용 일시</th><th scope="col">이용 항목</th><th scope="col">차감량</th></tr>
                </thead>
                <tbody>
                  {debits.map(debit => (
                    <tr key={debit.id}>
                      <td><HistoryTime value={debit.usedAt} /></td>
                      <td>{debit.description}</td>
                      <td>−{formatTokens(debit.chargedTokens)} 토큰</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {history.isFetchNextPageError && (
              <p className="payment-review__status" role="status">이전 차감 내역을 불러오지 못했어요.</p>
            )}
            {history.hasNextPage && (
              <button type="button" className="payment-review__reload" disabled={history.isFetching}
                onClick={() => void history.fetchNextPage()}>
                {history.isFetchingNextPage ? '불러오는 중…' : '차감 내역 더 보기'}
              </button>
            )}
          </section>
        )}
        <footer className="payment-review__footer"><BusinessInfo /></footer>
      </main>
    </div>
  );
}
