'use client';

import type { CatalogProduct, CatalogVariant } from '@da/contracts';
import { LOW_STOCK_THRESHOLD, MAX_LINE_QTY, ROUTES } from '@da/contracts/constants';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { isArabic } from '../i18n/locale';
import { cartErrorMessage, loadCartApi } from '../lib/lazy-clients';
import {
  formatActivation,
  formatDelivery,
  formatDevices,
  formatFulfillment,
  formatLicensePeriod,
  formatPlatform,
  formatPrice,
  variantLabel,
} from '../lib/format';

import {
  CartIcon,
  MinusIcon,
  PlusIcon,
  ProductGlyph,
  SpecMark,
  SupportIcon,
  type SpecKind,
} from './icons';

/**
 * Everything on a product page that changes when the shopper chooses.
 *
 * Split out as a client component so the licence picker actually works: the
 * price, the specification table and the delivery promise all belong to the
 * selected variant, and a page where picking "3 years" leaves the 1-year price
 * on screen is worse than one with no picker at all.
 *
 * It still renders on the server for the first paint, so the crawler sees the
 * default variant's price and specs in the HTML — which is what the structured
 * data on the page claims, and the two must agree.
 *
 * Shaped after the store this replaces, because that page is doing something
 * right: the specification grid, the stepper with a running total and the bar
 * that follows you down the page are all things a licence buyer uses. What is
 * not carried over is the part of that page which is not true — the certifier
 * badges it never earned and the "16 visitors are viewing this now" a plugin
 * makes up on every load.
 */
export function BuyBox({ product, locale }: { product: CatalogProduct; locale: string }) {
  const ar = isArabic(locale);
  const t = useTranslations('buyBox');
  const tc = useTranslations('common');
  const tf = useTranslations('format');

  const [selectedId, setSelectedId] = useState(product.selectedVariantId);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  /**
   * Whether the real buy row has gone up past the top of the screen, which is
   * the only thing the following bar needs to know.
   *
   * A scroll listener rather than an `IntersectionObserver`, which is the wrong
   * instrument here and quietly so. An observer reports one boolean, and above
   * the viewport and below it produce the same one — so moving between those
   * two states crosses no threshold and fires no callback. Measured on this
   * page: the row starts below the fold, and a flick that carries it past the
   * top in a single frame never reports anything at all, leaving the bar hidden
   * for the rest of the page.
   *
   * The cost this avoids is real but small, and it is paid for: the listener is
   * passive, and it never measures more than once a frame because the work is
   * deferred to a `requestAnimationFrame` that will not be queued twice.
   * Setting the same value again is a React no-op, so a screen's worth of
   * scrolling re-renders nothing.
   */
  const actionsRef = useRef<HTMLDivElement>(null);
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const node = actionsRef.current;
    if (!node) return;

    let frame = 0;
    const measure = (): void => {
      frame = 0;
      setPassed(node.getBoundingClientRect().bottom < 0);
    };
    const onScroll = (): void => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // The floating WhatsApp button shares the bottom edge with the bar; while
  // the bar is up the stylesheet lifts the button above it (REV-0127).
  useEffect(() => {
    document.body.classList.toggle('has-buy-bar', passed);
    return () => document.body.classList.remove('has-buy-bar');
  }, [passed]);

  const selected: CatalogVariant =
    product.variants.find((variant) => variant.id === selectedId) ?? product.variants[0]!;

  const stocked = selected.fulfillmentMode === 'FROM_STOCK';
  const lowStock =
    selected.inStock && selected.available !== null && selected.available <= LOW_STOCK_THRESHOLD;
  // A stocked line cannot be sold beyond what is on the shelf; a made-to-order
  // one is capped only by the per-line limit that exists to catch fraud.
  const maxQty = stocked ? Math.min(MAX_LINE_QTY, selected.available ?? 0) : MAX_LINE_QTY;

  // Multiplied here rather than trusted from anywhere: it is the one number on
  // the page a shopper checks against their own arithmetic.
  const total = formatPrice({
    amount: (Number(selected.price.amount) * qty).toFixed(2),
    currency: selected.price.currency,
  });

  // The answer to the last tap says nothing about a new choice.
  function clearAnswer(): void {
    setAdded(false);
    setError(null);
  }

  async function add(): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      // The client announces the new cart, which is how the header badge
      // hears about it — this component cannot reach it any other way.
      const cartApi = await loadCartApi();
      await cartApi.add(selected.id, qty, { locale, currency: selected.price.currency });
      setAdded(true);
    } catch (caught) {
      setError(await cartErrorMessage(caught, t('addFailed')));
    } finally {
      setBusy(false);
    }
  }

  /**
   * The specification rows, built from the variant rather than written per
   * product.
   *
   * The old store typed this table into each product's description by hand,
   * which is why one product says "مدى الحياة" and the next says "دائم" for the
   * same licence term. Here it is the same fields the cart, the licence email
   * and the structured data read, so the page cannot describe a variant the
   * shop would not actually deliver.
   */
  // A term or device count the product does not state is left out (TASK-0134).
  const term = formatLicensePeriod(selected, tf);
  const devices = formatDevices(selected.deviceCount, tf);
  const specs: { kind: SpecKind; label: string; value: string }[] = [
    ...(term === null ? [] : [{ kind: 'term' as const, label: t('specTerm'), value: term }]),
    ...(devices === null
      ? []
      : [{ kind: 'devices' as const, label: t('specDevices'), value: devices }]),
    {
      kind: 'activation',
      label: t('specActivation'),
      value: formatActivation(selected.activationMethod, tf),
    },
    {
      kind: 'delivery',
      label: t('specDelivery'),
      value: formatDelivery(selected.deliverySlaSeconds, tf, selected.fulfillmentMode),
    },
    {
      kind: 'supply',
      label: t('specSupply'),
      value: formatFulfillment(selected.fulfillmentMode, tf, selected.inStock),
    },
    {
      kind: 'platform',
      label: t('specPlatform'),
      value: formatPlatform(selected.platform, tf),
    },
  ];

  if (selected.requiresActivationEmail) {
    specs.push({
      kind: 'email',
      label: t('specEmail'),
      value: t('specEmailValue'),
    });
  }
  if (product.hasGoldenWarranty) {
    specs.push({
      kind: 'warranty',
      label: t('specWarranty'),
      value: tc('goldenWarranty'),
    });
  }

  const cartHref = ar ? ROUTES.cart : `/${locale}${ROUTES.cart}`;
  const image = product.images[0];

  const stepper = (
    <div className="stepper" role="group" aria-label={t('quantity')}>
      <button
        type="button"
        onClick={() => {
          setQty(Math.max(1, qty - 1));
          clearAnswer();
        }}
        disabled={qty <= 1}
        aria-label={t('decrease')}
      >
        <MinusIcon />
      </button>
      {/* The number is read, not edited: a text field here invites "0" and
          "-3", and every one of those is a validation message for a control
          with two buttons that cannot produce a wrong value. */}
      <output>{qty}</output>
      <button
        type="button"
        onClick={() => {
          setQty(Math.min(Math.max(1, maxQty), qty + 1));
          clearAnswer();
        }}
        disabled={qty >= Math.max(1, maxQty)}
        aria-label={t('increase')}
      >
        <PlusIcon />
      </button>
    </div>
  );

  return (
    <div className="buy">
      <div className="price-row">
        <p className="price">
          <strong>{formatPrice(selected.price)}</strong>
          {selected.price.compareAt ? (
            <>
              <s>
                {formatPrice({
                  amount: selected.price.compareAt,
                  currency: selected.price.currency,
                })}
              </s>
              {selected.price.discountPercent ? (
                <span className="badge badge-accent">
                  {t('discountOff', { percent: String(selected.price.discountPercent) })}
                </span>
              ) : null}
            </>
          ) : null}
        </p>

        {/* Next to the price, where the old page puts it, because it is part
            of what the money buys rather than a line in a table. */}
        {product.hasGoldenWarranty ? (
          <a
            className="warranty-pill"
            href={ar ? ROUTES.goldenWarranty : `/${locale}${ROUTES.goldenWarranty}`}
          >
            <SpecMark kind="warranty" />
            <span>{t('warrantyProgram')}</span>
          </a>
        ) : null}
      </div>

      {product.variants.length > 1 ? (
        <fieldset className="variants">
          <legend>{t('chooseLicence')}</legend>
          <div className="variant-list">
            {product.variants.map((variant) => (
              <label
                key={variant.id}
                className={`variant${variant.id === selected.id ? ' is-selected' : ''}${
                  variant.inStock ? '' : ' is-out'
                }`}
              >
                <input
                  type="radio"
                  name="variant"
                  value={variant.id}
                  checked={variant.id === selected.id}
                  disabled={!variant.inStock}
                  onChange={() => {
                    setSelectedId(variant.id);
                    setQty(1);
                    clearAnswer();
                  }}
                />
                <span className="radio" aria-hidden="true" />
                <span className="variant-text">
                  <span className="variant-label">{variantLabel(variant, tf)}</span>
                  <span className="variant-sub">
                    {formatDelivery(variant.deliverySlaSeconds, tf, variant.fulfillmentMode)}
                  </span>
                </span>
                <span className="variant-price">
                  {formatPrice(variant.price)}
                  {variant.price.compareAt ? (
                    <s>
                      {formatPrice({
                        amount: variant.price.compareAt,
                        currency: variant.price.currency,
                      })}
                    </s>
                  ) : null}
                </span>
                {!variant.inStock ? <span className="variant-out">{t('soldOut')}</span> : null}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {lowStock ? (
        <p className="stock stock-low">
          {t('onlyLeft', { count: String(selected.available ?? 0) })}
        </p>
      ) : null}

      {/* The observed element is this wrapper rather than the button, so the
          bar behaves the same on a sold-out product — where there is no button
          to observe and the bar never appears anyway. */}
      <div ref={actionsRef}>
        {selected.inStock ? (
          <div className="buy-actions">
            {stepper}
            <button
              type="button"
              className="btn btn-primary btn-buy"
              onClick={() => void add()}
              disabled={busy}
            >
              <CartIcon />
              <span>{busy ? '…' : tc('addToCart')}</span>
            </button>
            <p className="buy-total">
              <span>{tc('total')}</span>
              <strong>{total}</strong>
            </p>
          </div>
        ) : (
          <p className="stock stock-out">{t('unavailable')}</p>
        )}
      </div>

      {error ? (
        <p className="error buy-feedback" role="alert">
          {error}
        </p>
      ) : null}

      {/* A live region that is always in the document, so the confirmation
          is announced when it appears — a region inserted together with its
          text is often not read at all. The link says where it goes: it
          opens the cart, and it was labelled "Go to checkout". */}
      <div role="status" className="buy-feedback">
        {added && (
          <div className="added added-in">
            <span>{t('added')}</span> <a href={cartHref}>{t('viewCart')}</a>
          </div>
        )}
      </div>

      {/* The kit's `data-list`: two columns of quiet boxes, a small label over
          a bold answer, each with the mark the cart and the licence email use.
          After the buy button rather than before it (owner, 2026-10-07): the
          choice and the button come first, so they sit in the first screen;
          the facts that support the choice follow (TASK-0122). */}
      <dl className="specs data-list">
        {specs.map((spec) => (
          <div key={spec.kind}>
            <span className="spec-mark" aria-hidden="true">
              <SpecMark kind={spec.kind} />
            </span>
            <dt>{spec.label}</dt>
            <dd>{spec.value}</dd>
          </div>
        ))}
      </dl>

      {/* The same controls, following the page down. Always in the document
          and slid in by the CSS transition on `is-shown`, like the header's
          drawer: the two blocks above and here were the only framer-motion
          elements left in the storefront, and the library was 45 KB of
          gzipped script on every product page for a slide and a fade
          (TASK-0101). The hidden copy is `visibility: hidden`, which keeps
          its controls out of the tab order and away from screen readers.

          On a phone it is up from the moment the page opens (owner,
          2026-12-26; TASK-0152): the picture, the chosen licence, the total
          and the button, under a line of the shop's promises, above the tab
          bar. The stylesheet decides that from `is-buyable` alone, so it is
          in the first paint and needs no measurement here; the page's own
          button stands down there rather than being the same button twice.
          The line of promises gives way to the answer to a tap, since the
          answer in the page may be a screen away. */}
      {(() => {
        const shown = selected.inStock && passed;
        return (
          <div
            className={`buy-bar${selected.inStock ? ' is-buyable' : ''}${shown ? ' is-shown' : ''}`}
          >
            <div className="buy-bar-strip">
              <div role="status" className="buy-bar-answer">
                {error ? <span className="buy-bar-error">{error}</span> : null}
                {added && !error ? (
                  <>
                    <span>{t('added')}</span> <a href={cartHref}>{t('viewCart')}</a>
                  </>
                ) : null}
              </div>
              {error || added ? null : (
                <ul className="buy-bar-promises">
                  {product.hasGoldenWarranty ? (
                    <li>
                      <SpecMark kind="warranty" />
                      <span>{tc('goldenWarranty')}</span>
                    </li>
                  ) : null}
                  <li>
                    <SpecMark kind="delivery" />
                    <span>{t('promiseEmail')}</span>
                  </li>
                  <li>
                    <SupportIcon />
                    <span>{t('promiseSupport')}</span>
                  </li>
                </ul>
              )}
            </div>
            <div className="buy-bar-inner">
              <span className="buy-bar-thumb" aria-hidden="true">
                {image ? (
                  <Image src={image.url} alt="" width={48} height={48} />
                ) : (
                  <ProductGlyph slug={product.slug} />
                )}
              </span>
              <span className="buy-bar-name">{product.name}</span>
              <span className="buy-bar-licence">
                <span>{variantLabel(selected, tf)}</span>
                {qty > 1 ? <bdi dir="ltr">× {qty}</bdi> : null}
              </span>
              <span className="buy-bar-price">{total}</span>
              {stepper}
              <button
                type="button"
                className="btn btn-primary btn-buy"
                onClick={() => void add()}
                disabled={busy}
              >
                <CartIcon />
                <span>{busy ? '…' : tc('addToCart')}</span>
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
