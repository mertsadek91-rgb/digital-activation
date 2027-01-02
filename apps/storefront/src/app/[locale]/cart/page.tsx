'use client';

import type { Cart, CartLine, OfferSuggestions } from '@da/contracts';
import { MAX_LINE_QTY, ROUTES } from '@da/contracts/constants';
import Image from 'next/image';
import { Link } from '../../../components/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ClientBreadcrumbs } from '../../../components/breadcrumbs-client';
import { CheckoutSteps } from '../../../components/checkout-steps';
import {
  ArrowIcon,
  CartIcon,
  CheckIcon,
  FileIcon,
  LockIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
  WarningIcon,
} from '../../../components/icons';
import { DiscountLicence, SuggestionList } from '../../../components/offer-suggestions';
import { isArabic } from '../../../i18n/locale';
import { cartApi, CartError } from '../../../lib/cart-client';
import { formatDelivery, formatFulfillment, formatPrice, variantLabel } from '../../../lib/format';

/**
 * The cart, after the Stitch cart design (TASK-0155): the page band with the
 * three steps, one card holding every line with its stepper and bin, the
 * discount code on one row under it, what goes well with it below, and the
 * order summary as a card at the side that stays in view.
 *
 * A client page, because the cart is identified by an httpOnly cookie the API
 * holds and is different for every visitor — there is nothing here to cache or
 * to index, and the layout marks it noindex for that reason.
 *
 * Two things it refuses to do quietly. When stock granted less than was asked
 * for, it says so with the numbers rather than showing a trimmed line; and
 * when a price has moved since the line was added, it keeps charging the old
 * one and shows the difference, because a total that changes on the way to the
 * pay button is how a sale is lost. The exception is a seasonal sale price,
 * which was advertised with an end date: when the sale ends the line goes back
 * to the current price and says so (`saleEnded`).
 *
 * One discount per cart — the coupon, the volume tier or the pair discount,
 * whichever is largest — and when a typed code is not the one applied, the
 * summary says why instead of listing it as though it were.
 */
export default function CartPage() {
  const router = useRouter();
  const params = useParams<{ locale: string }>();
  const locale = params.locale ?? 'ar';
  const prefix = isArabic(locale) ? '' : `/${locale}`;
  const t = useTranslations('cart');
  const tc = useTranslations('common');
  const to = useTranslations('offers');

  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [code, setCode] = useState('');

  const [linkNote, setLinkNote] = useState<string | null>(null);
  // Guards the one-time link handling below against the effect running twice
  // (React's development double-invoke, or a locale change): a renewal link
  // opened once must add its licence once.
  const linkHandled = useRef(false);

  const load = useCallback(async () => {
    try {
      setCart(await cartApi.get({ locale }));
    } catch (caught) {
      setError(caught instanceof CartError ? caught.message : t('loadFailed'));
    }
  }, [locale, t]);

  /*
   * Two links arrive here from email.
   *
   *   ?restore=<token>  the abandoned-cart email: re-attach that cart to this
   *                     browser, with its recovery code if one was offered.
   *   ?add=<variant>    the renewal reminder: put the same licence in the cart
   *                     (&qty= for a multi-seat order), one click to checkout.
   *
   * Read from `window.location` inside the effect rather than through
   * `useSearchParams`, which would need a Suspense boundary around a page
   * that renders nothing useful on the server anyway. The parameters are
   * dropped from the address once read, so a reload or a shared URL does not
   * add the licence a second time or carry the restore token around.
   */
  useEffect(() => {
    // A second run must not start a plain load beside the restore: a GET with
    // the old cookie landing after it would put the old cart back.
    if (linkHandled.current) return;
    linkHandled.current = true;

    const query = new URLSearchParams(window.location.search);
    const restore = query.get('restore');
    const add = query.get('add');
    const asked = Number.parseInt(query.get('qty') ?? '1', 10) || 1;
    const qty = Math.min(MAX_LINE_QTY, Math.max(1, asked));
    if (restore || add) window.history.replaceState(null, '', window.location.pathname);

    void (async () => {
      try {
        if (restore) {
          const result = await cartApi.restore(restore, { locale });
          setCart(result.cart);
          setLinkNote(
            result.restored
              ? result.cart.coupon
                ? t('restoredWithCode')
                : t('restored')
              : t('restoreExpired'),
          );
          return;
        }
        if (add) {
          setCart(await cartApi.add(add, qty, { locale }));
          setLinkNote(t('addedFromLink'));
          return;
        }
        await load();
      } catch (caught) {
        setError(
          caught instanceof CartError
            ? caught.message
            : restore
              ? t('restoreFailed')
              : t('addFromLinkFailed'),
        );
        await load();
      }
    })();
  }, [load, locale, t]);

  async function act(key: string, run: () => Promise<Cart>): Promise<void> {
    setBusy(key);
    setError(null);
    try {
      setCart(await run());
      router.refresh();
    } catch (caught) {
      setError(caught instanceof CartError ? caught.message : t('updateFailed'));
    } finally {
      setBusy(null);
    }
  }

  const band = (
    <div className="page-band">
      <div className="shell">
        <ClientBreadcrumbs
          items={[
            { name: tc('home'), href: `${prefix}/` },
            { name: t('title'), href: `${prefix}${ROUTES.cart}` },
          ]}
        />
        <div className="band-row">
          <header className="page-head cart-head">
            <h1>{t('title')}</h1>
            {cart && cart.itemCount > 0 ? (
              <p className="cart-head-count">{t('itemCount', { count: cart.itemCount })}</p>
            ) : null}
          </header>
          {cart && cart.lines.length > 0 ? <CheckoutSteps current="cart" prefix={prefix} /> : null}
        </div>
      </div>
    </div>
  );

  if (!cart) {
    return (
      <>
        {band}
        <main className="shell cart-page">
          {error ? (
            <p className="alert alert-error" role="alert">
              <WarningIcon size={20} />
              <span>{error}</span>
            </p>
          ) : (
            <p className="notice" aria-busy="true">
              …
            </p>
          )}
        </main>
      </>
    );
  }

  const blocked = cart.lines.some((line) => line.unavailable);

  if (cart.lines.length === 0) {
    return (
      <>
        {band}
        <main className="shell cart-page">
          {linkNote ? (
            <p className="alert alert-info">
              <CheckIcon size={20} />
              <span>{linkNote}</span>
            </p>
          ) : null}
          {error ? (
            <p className="alert alert-error" role="alert">
              <WarningIcon size={20} />
              <span>{error}</span>
            </p>
          ) : null}
          <div className="empty-state">
            <span className="iconbox status-icon" aria-hidden="true">
              <CartIcon />
            </span>
            <h2>{t('emptyTitle')}</h2>
            <p>{t('emptyLede')}</p>
            <Link href={`${prefix}${ROUTES.store}`} className="btn btn-primary">
              {t('browseStore')}
              <ArrowIcon size={18} />
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      {band}
      <main className="shell cart-page">
        {linkNote ? (
          <p className="alert alert-info">
            <CheckIcon size={20} />
            <span>{linkNote}</span>
          </p>
        ) : null}

        {/* Stated, not silently applied. A cart that trims a line without saying
          so sends the shopper to checkout expecting something else. */}
        {cart.adjustments.map((entry) => (
          <p key={entry.sku} className="alert alert-warning">
            <WarningIcon size={20} />
            <span>
              {t('adjusted', {
                sku: entry.sku,
                requested: String(entry.requestedQty),
                granted: String(entry.grantedQty),
              })}
            </span>
          </p>
        ))}

        {error ? (
          <p className="alert alert-error" role="alert">
            <WarningIcon size={20} />
            <span>{error}</span>
          </p>
        ) : null}

        <div className="cart-layout">
          <div className="cart-main">
            <ul className="cart-lines" aria-label={t('itemCount', { count: cart.itemCount })}>
              {cart.lines.map((line) => (
                <Line
                  key={line.id}
                  line={line}
                  locale={locale}
                  busy={busy === line.variantId}
                  onQty={(qty) =>
                    void act(line.variantId, () => cartApi.setQty(line.variantId, qty, { locale }))
                  }
                />
              ))}
            </ul>

            {/* The discount code, under the lines as the kit draws it. Once a
                code is on, the same place says which, what it takes off, and
                — one discount per cart — when another discount beat it. */}
            {cart.coupon ? (
              <div className="coupon coupon-applied">
                <p className="alert">
                  <CheckIcon size={20} />
                  <span>
                    {t('couponApplied')}: <strong>{cart.coupon.name}</strong>
                    {cart.couponSuperseded && cart.automaticDiscount ? (
                      <span className="offer-superseded">
                        {' '}
                        {cart.automaticDiscount.kind === 'volume'
                          ? to('couponSupersededVolume')
                          : to('couponSupersededPair')}
                      </span>
                    ) : (
                      <span className="coupon-amount" dir="ltr">
                        {' '}
                        −{formatPrice(cart.discount)}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="linky"
                    disabled={busy === 'coupon'}
                    onClick={() => void act('coupon', () => cartApi.removeCoupon({ locale }))}
                  >
                    {t('removeCoupon')}
                  </button>
                </p>
              </div>
            ) : (
              <form
                className="coupon"
                onSubmit={(event) => {
                  event.preventDefault();
                  void act('coupon', () => cartApi.applyCoupon(code, { locale }));
                }}
              >
                <label htmlFor="coupon-code">{t('couponLabel')}</label>
                <input
                  id="coupon-code"
                  className="input"
                  type="text"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder={t('couponPlaceholder')}
                  dir="ltr"
                  autoComplete="off"
                  aria-invalid={cart.couponError ? true : undefined}
                />
                <button
                  type="submit"
                  className="btn btn-outline"
                  disabled={busy === 'coupon' || !code}
                >
                  {t('applyCoupon')}
                </button>
                {cart.couponError ? (
                  <p className="alert alert-error" role="alert">
                    <WarningIcon size={20} />
                    <span>{cart.couponError}</span>
                  </p>
                ) : null}
              </form>
            )}
          </div>

          <aside className="cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">{t('summary')}</h2>

            <VolumeProgress cart={cart} />

            <dl className="totals">
              <div>
                <dt>{tc('subtotal')}</dt>
                <dd>{formatPrice(cart.subtotal)}</dd>
              </div>
              {cart.coupon && !cart.couponSuperseded ? (
                <div className="totals-discount">
                  <dt>{cart.coupon.name}</dt>
                  <dd>−{formatPrice(cart.discount)}</dd>
                </div>
              ) : null}
              {cart.automaticDiscount ? (
                <div className="totals-discount">
                  <dt>
                    {cart.automaticDiscount.kind === 'volume'
                      ? to('volumeApplied', { percent: cart.automaticDiscount.percent })
                      : to('pairApplied')}
                    <DiscountLicence number={cart.automaticDiscount.licenceNumber} />
                  </dt>
                  <dd>−{formatPrice(cart.discount)}</dd>
                </div>
              ) : null}
              <div className="totals-total">
                <dt>{tc('total')}</dt>
                <dd>{formatPrice(cart.total)}</dd>
              </div>
            </dl>

            {/* Shown only when something is actually being held. Most of this
              catalog is made to order and holds nothing, so a countdown there
              would be invented urgency. */}
            {cart.reservationExpiresAt ? <p className="hold-note">{t('holdNote')}</p> : null}

            {/* The checkout refuses a cart holding a line nobody can buy, so the
                button waits until that line is removed instead of failing a
                step later (owner, 2026-10-29; TASK-0151). */}
            {blocked ? (
              <>
                <p className="cart-blocked-note" role="status">
                  {t('unavailableBlocks')}
                </p>
                <button type="button" className="btn btn-primary btn-wide" disabled>
                  {t('checkout')}
                  <ArrowIcon size={18} />
                </button>
              </>
            ) : (
              <Link href={`${prefix}${ROUTES.checkout}`} className="btn btn-primary btn-wide">
                {t('checkout')}
                <ArrowIcon size={18} />
              </Link>
            )}

            <p className="secure-note">
              <LockIcon size={20} />
              <span>{t('reviewNote')}</span>
            </p>
          </aside>

          <CartSuggestions
            slugs={cart.lines.map((line) => line.productSlug)}
            locale={locale}
            currency={cart.currency}
            unlockPercent={
              cart.volume?.next && cart.volume.next.itemsToGo === 1
                ? cart.volume.next.percent
                : null
            }
            onAdded={(next) => {
              setCart(next);
              router.refresh();
            }}
          />
        </div>

        {/* Fixed above the phone's bottom bar (owner, 2026-10-07; TASK-0125):
            the total the checkout will charge, then more offers or straight
            to checkout. On a desktop the summary card beside the lines holds
            all three, so the bar is hidden there. */}
        <div className="cart-end-actions" role="region" aria-label={t('summary')}>
          <p className="cart-end-total">
            <span>{tc('total')}</span>
            <strong>{formatPrice(cart.total)}</strong>
            {Number(cart.discount.amount) > 0 ? (
              <s className="cart-end-was">{formatPrice(cart.subtotal)}</s>
            ) : null}
          </p>
          <div className="cart-end-buttons">
            <Link href={`${prefix}${ROUTES.store}?onSale=1`} className="btn btn-outline">
              {t('browseOffers')}
            </Link>
            {blocked ? (
              <button type="button" className="btn btn-primary" disabled>
                {t('checkout')}
                <ArrowIcon size={18} />
              </button>
            ) : (
              <Link href={`${prefix}${ROUTES.checkout}`} className="btn btn-primary">
                {t('checkout')}
                <ArrowIcon size={18} />
              </Link>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

/**
 * "Add 1 more licence to save 10%". Only from the real tiers, and only when
 * the panel asks for the bar; the numbers are the API's, not recomputed here.
 */
function VolumeProgress({ cart }: { cart: Cart }) {
  const to = useTranslations('offers');
  const volume = cart.volume;
  if (!volume?.showProgressBar) return null;
  if (volume.next) {
    return (
      <div className="volume-progress">
        <p>{to('progressNext', { count: volume.next.itemsToGo, percent: volume.next.percent })}</p>
        <progress
          value={cart.itemCount}
          max={volume.next.minItems}
          aria-label={to('progressLabel')}
        />
        <DiscountLicence number={volume.licenceNumber} />
      </div>
    );
  }
  if (volume.applied) {
    return (
      <div className="volume-progress is-top">
        <p>{to('progressTop', { percent: volume.applied.percent })}</p>
      </div>
    );
  }
  return null;
}

/** The "goes well with" strip under the cart, when the panel shows it there. */
function CartSuggestions({
  slugs,
  locale,
  currency,
  unlockPercent,
  onAdded,
}: {
  slugs: string[];
  locale: string;
  currency: string;
  unlockPercent: number | null;
  onAdded: (cart: Cart) => void;
}) {
  const to = useTranslations('offers');
  const [data, setData] = useState<OfferSuggestions | null>(null);
  const key = slugs.join(',');

  useEffect(() => {
    if (!key) return;
    let live = true;
    cartApi
      .suggestions(key.split(','), 'cart', { locale, currency })
      .then((result) => {
        if (live) setData(result);
      })
      // A strip that cannot load is a strip that is not there.
      .catch(() => {
        if (live) setData(null);
      });
    return () => {
      live = false;
    };
  }, [key, locale, currency]);

  if (!data || data.items.length === 0) return null;
  return (
    <section className="offer-strip" aria-labelledby="cart-suggestions">
      <h2 id="cart-suggestions">
        {unlockPercent ? to('cartTitleUnlock', { percent: unlockPercent }) : to('cartTitle')}
      </h2>
      <SuggestionList
        items={data.items}
        locale={locale}
        licenceNumber={data.licenceNumber}
        unlockPercent={unlockPercent}
        onAdded={onAdded}
      />
    </section>
  );
}

/**
 * One line: the kit's `cart-item` — the mark (or the product image), the
 * name and what the licence is, the line's price in brand, then the stepper
 * and the bin at the end of the row.
 */
function Line({
  line,
  locale,
  busy,
  onQty,
}: {
  line: CartLine;
  locale: string;
  busy: boolean;
  onQty: (qty: number) => void;
}) {
  const t = useTranslations('cart');
  const tf = useTranslations('format');
  const to = useTranslations('offers');
  const prefix = isArabic(locale) ? '' : `/${locale}`;
  // The room left above what this line already has, plus what it has.
  const maxQty = Math.min(MAX_LINE_QTY, line.qty + line.availableToAdd);

  return (
    <li
      className={line.unavailable ? 'cart-line is-unavailable' : 'cart-line'}
      aria-busy={busy || undefined}
    >
      <div className="cart-line-media">
        {line.image ? (
          <Image src={line.image.url} alt={line.image.alt} fill sizes="72px" />
        ) : (
          <span className="iconbox" aria-hidden="true">
            <FileIcon size={22} />
          </span>
        )}
      </div>

      <div className="cart-line-body">
        <Link href={`${prefix}${ROUTES.product(line.productSlug)}`} className="cart-line-name">
          {line.productName}
        </Link>
        <p className="cart-line-spec">
          {variantLabel(line, tf)} ·{' '}
          {formatDelivery(line.deliverySlaSeconds, tf, line.fulfillmentMode)} ·{' '}
          {formatFulfillment(line.fulfillmentMode, tf)}
        </p>
        {line.unavailable ? (
          <p className="cart-line-unavailable" role="status">
            {t('lineUnavailable')}
          </p>
        ) : null}
        {line.requiresActivationEmail ? (
          <p className="cart-line-note">{t('activationEmailNote')}</p>
        ) : null}

        {/* The snapshot is what gets charged; the change is disclosed.
            Through the formatter rather than a "$" typed around the number,
            which read "12.00$" in Arabic. The API reports the new price in
            USD only (`nowUsd`), so it is shown in dollars rather than labelled
            with the line's display currency it was never converted to. */}
        {line.sale ? (
          <div className="cart-line-sale">
            <span className="badge badge-accent">
              {line.sale.name
                ? to('saleBadge', { name: line.sale.name, percent: line.sale.percent })
                : to('saleBadgeNoName', { percent: line.sale.percent })}
            </span>
            <DiscountLicence number={line.sale.licenceNumber} />
          </div>
        ) : null}
        {line.saleEnded ? <p className="cart-line-note">{to('saleEnded')}</p> : null}

        {line.priceChanged ? (
          <p className="cart-line-note">
            {t.rich('priceChanged', {
              price: formatPrice({ amount: line.priceChanged.nowUsd, currency: 'USD' }),
              bdi: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
            })}
          </p>
        ) : null}
      </div>

      {/* Its own cell, so on a phone it shares one row with the stepper and the
          bin under the name (owner, 2026-10-07; TASK-0123). */}
      <p className="cart-line-price">
        <strong>{formatPrice(line.lineTotal)}</strong>
        {line.qty > 1 ? (
          <span className="cart-line-unit">
            {t('unitPrice', { price: formatPrice(line.unitPrice) })}
          </span>
        ) : null}
      </p>

      <div className="cart-line-controls">
        <div className="stepper" role="group" aria-label={t('quantity')}>
          <button
            type="button"
            onClick={() => onQty(line.qty - 1)}
            disabled={busy || line.qty <= 1}
            aria-label={t('decrease')}
          >
            <MinusIcon />
          </button>
          <output aria-live="polite">{line.qty}</output>
          <button
            type="button"
            onClick={() => onQty(line.qty + 1)}
            disabled={busy || line.unavailable || line.qty >= maxQty}
            aria-label={t('increase')}
          >
            <PlusIcon />
          </button>
        </div>
        <button
          type="button"
          className="icon-button btn-remove"
          disabled={busy}
          onClick={() => onQty(0)}
          aria-label={t('removeLine')}
          title={t('removeLine')}
        >
          <TrashIcon />
        </button>
      </div>
    </li>
  );
}
