import { useInfiniteQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { getPaymentReviewHistoryQueryKey } from '../../api/generated/@tanstack/react-query.gen';
import { getPaymentReviewHistory } from '../../api/generated/sdk.gen';
import { usePrivateImageSession } from '../../lib/private-image-session';
import { BusinessInfo } from './BusinessInfo';
import { ProductBrand } from './ui-v2/ProductBrand';
import './payment-review.css';

function formatTokens(value: string) {
  const [whole, fraction] = value.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction ? `${grouped}.${fraction}` : grouped;
}

export function PaymentReviewHistoryPage() {
  const epoch = usePrivateImageSession();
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
  const pages = history.data?.pages;
  const balance = pages?.[pages.length - 1]?.remainingTokens;
  const debits = pages?.flatMap(page => page.debits) ?? [];

  return (
    <div className="payment-review theme-v2">
      <header className="payment-review__header">
        <ProductBrand compact />
        <Link to="/billing"><ArrowLeft size={16} /> 사용량 충전으로</Link>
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
          <p>유료 충전 내역은 결제 서비스가 연결되면 표시돼요.</p>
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
                      <td><time dateTime={debit.usedAt}>{debit.usedAt.slice(0, 16).replace('T', ' ')}</time></td>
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
