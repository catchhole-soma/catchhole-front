import { Navigate, Outlet, useLocation, useOutletContext } from 'react-router';
import type { PaymentReviewPageResponse } from '../../api/generated/types.gen';
import { usePaymentReviewAccess } from '../../hooks/usePaymentReviewAccess';
import { PaymentReviewPage } from './PaymentReviewPage';
import { PaymentReviewLegalPage } from './PaymentReviewLegalPage';

export function PaymentReviewRoute() {
  const access = usePaymentReviewAccess();
  const location = useLocation();
  const history = location.pathname.replace(/\/$/, '') === '/billing/history';
  const billing = location.pathname.replace(/\/$/, '') === '/billing';
  const returned = billing && new URLSearchParams(location.search).has('paymentId');
  if (access.pending || (!history && access.pagePending)) {
    return <div className="payment-review theme-v2" role="status">페이지를 확인하고 있어요.</div>;
  }
  if (history && access.historyAllowed) {
    return <Outlet key={access.epoch} context={access.purchaseAllowed} />;
  }
  if (billing && access.historyAllowed && !access.purchaseAllowed && !returned && access.review) {
    return <Navigate to="/billing/history" replace />;
  }
  if (!access.allowed || !access.review || (!billing && !access.review.terms)) {
    return <Navigate to="/works" replace />;
  }
  return <Outlet key={access.epoch} context={access.purchaseAllowed ? access.review : { ...access.review, ready: false, verifiedCheckout: false }} />;
}

export function AuthorizedPaymentReviewPage() {
  const review = useOutletContext<PaymentReviewPageResponse>();
  return <PaymentReviewPage review={review} />;
}

export function AuthorizedPaymentReviewLegalPage({ type }: { type: 'terms' | 'privacy' }) {
  const review = useOutletContext<PaymentReviewPageResponse>();
  return <PaymentReviewLegalPage content={review[type]} returnPath="/billing" />;
}
