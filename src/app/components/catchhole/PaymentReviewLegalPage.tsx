import { useQuery } from '@tanstack/react-query';
import { getPublishedPaidTermsOptions } from '../../api/generated/@tanstack/react-query.gen';
import { ArrowLeft } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { LegalDocumentMarkdown } from './LegalDocumentContent';
import { ProductBrand } from './ui-v2/ProductBrand';

// Review documents do not replace published documents or signup consent.
export function PaymentReviewLegalPage({ content, returnPath }: { content: string; returnPath: string }) {
  return (
    <div className="legal-page theme-v2">
      <header className="legal-page__header">
        <ProductBrand compact />
        <Link className="legal-page__back" to={returnPath}>
          <ArrowLeft size={17} />사용량 충전으로 돌아가기
        </Link>
      </header>
      <main className="legal-page__main">
        <article className="legal-document">
          <LegalDocumentMarkdown content={content} />
        </article>
      </main>
    </div>
  );
}

export function PublishedPaidTerms() {
  const query = useQuery({ ...getPublishedPaidTermsOptions({ cache: 'no-store' }), retry: false, gcTime: 0 });
  const [params] = useSearchParams();
  const document = params.get('document');
  const version = params.get('version');
  const terms = query.data?.success ? query.data.data : undefined;
  return (
    <div className="legal-page theme-v2">
      <header className="legal-page__header">
        <ProductBrand compact />
        <Link className="legal-page__back" to="/landing"><ArrowLeft size={17} />홈으로</Link>
      </header>
      <main className="legal-page__main">
        {terms?.consentVersion && terms.terms && terms.purchaseConditions && terms.privacy && (!version || version === terms.consentVersion) ? (
          <article className="legal-document">
            <p>선택형 유료 충전 거래에 적용되는 문서입니다. 회원가입 시 확인하는 <Link to="/terms">회원 이용약관</Link>과 <Link to="/privacy">개인정보처리방침</Link>은 별도로 확인할 수 있습니다.</p>
            <p>이용약관 및 구매조건 버전 {terms.consentVersion}</p>
            {document !== 'privacy' && <LegalDocumentMarkdown content={terms.terms} />}
            {document !== 'privacy' && <LegalDocumentMarkdown content={terms.purchaseConditions} />}
            {document !== 'terms' && <LegalDocumentMarkdown content={terms.privacy} />}
          </article>
        ) : (
          <p role="status">{query.isPending ? '약관을 불러오고 있어요.' : '게시된 유료 충전 약관을 확인할 수 없어요. 구매 화면을 새로고침해 주세요.'}</p>
        )}
      </main>
    </div>
  );
}
