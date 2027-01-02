import { ROUTES } from '@da/contracts/constants';
import { useTranslations } from 'next-intl';

import { CheckIcon } from './icons';
import { Link } from './link';

/**
 * Cart → details → payment, in the page band of the cart and the checkout
 * (TASK-0155), so the change of screen reads as progress. A form that turns
 * into payment buttons with no signal between them reads as "did that work?",
 * the moment a shopper reloads and loses the page.
 *
 * Only the cart is a link back: the details are reopened by the checkout's own
 * "edit" button, which keeps what was typed.
 */
export function CheckoutSteps({
  current,
  prefix,
}: {
  current: 'cart' | 'details' | 'payment';
  prefix: string;
}) {
  const t = useTranslations('checkout');
  const tCart = useTranslations('cart');
  const steps = [
    { key: 'cart', label: tCart('title') },
    { key: 'details', label: t('stepDetails') },
    { key: 'payment', label: t('stepPayment') },
  ] as const;
  const at = steps.findIndex((step) => step.key === current);

  return (
    <ol className="checkout-steps" aria-label={t('steps')}>
      {steps.map((step, index) => {
        const body = (
          <>
            <span className="checkout-step-mark">
              {index < at ? <CheckIcon size={14} /> : index + 1}
            </span>
            {step.label}
          </>
        );
        return (
          <li
            key={step.key}
            className={index < at ? 'is-done' : undefined}
            aria-current={index === at ? 'step' : undefined}
          >
            {step.key === 'cart' && at > 0 ? (
              <Link href={`${prefix}${ROUTES.cart}`}>{body}</Link>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ol>
  );
}
