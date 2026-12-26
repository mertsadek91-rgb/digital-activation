import type { CatalogCard } from '@da/contracts';
import { ROUTES } from '@da/contracts/constants';
import type { Metadata } from 'next';
import { Link } from '../../components/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { alternates, buildGraph, canonical, jsonld } from '@da/seo';
import { BRAND } from '@da/ui';

import {
  ArrowIcon,
  DownloadIcon,
  HeadsetIcon,
  KeyIcon,
  PlusIcon,
  ShieldCheckIcon,
  TagIcon,
} from '../../components/icons';
import { ArticleArt } from '../../components/article-art';
import { CategoryLogos } from '../../components/category-logos';
import { HeroSlider } from '../../components/hero-slider';
import { MotionFadeIn } from '../../components/motion-wrapper';
import { ProductCard } from '../../components/product-card';
import { Tabs } from '../../components/tabs';
import { readingLabel } from '../../lib/format';
import { isArabic } from '../../i18n/locale';
import { getHome, getStore } from '../../lib/api';
import { FAMILY_ART } from '../../lib/family-art';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://digital-activation.com';

/** The catalog changes rarely; the home page is the most-hit page on the site. */
export const revalidate = 300;

/** One row of cards. */
const OFFERS = 4;

/** The categories a phone gets as shortcuts above the hero, when they exist. */
const QUICK_CATEGORIES = ['windows-11', 'windows', 'office', 'antivirus'];

/**
 * Home page, after the design the owner approved in Stitch (TASK-0153), built
 * from the UI Kit's parts.
 *
 * The order is the shopper's: the families on offer, the categories with their
 * makers' logos, what is discounted now, what sells and what is new, one row
 * of products per category behind tabs, then the reasons to trust the shop —
 * the four promises, the brands, the Golden Warranty panel, the three steps —
 * and the questions beside the blog. The newsletter card sits above the footer
 * on every page.
 *
 * Every section comes from the catalog and is left out when the catalog has
 * nothing for it. The offers band shows only products with a real discount.
 *
 * Three things are deliberately absent.
 *
 * There is no reviews section. The legacy home page showed a 4.9 rating and
 * two testimonials drawn from 565 reviews that no purchase stands behind, and
 * `Review.orderItemId` in this schema is required precisely so that cannot
 * happen again. The section returns when there are real reviews to put in it.
 *
 * There is no plan-comparison table: the shop sells licences, not tiers.
 *
 * And there are no headline numbers under the hero: counts of products and
 * brands, and "5 minutes", said nothing a buyer could act on.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });

  return {
    // Absolute: this one already ends in the brand, and the layout's template
    // would add it a second time.
    title: {
      absolute: `${t('heroHeadline')} | ${isArabic(locale) ? BRAND.nameAr : BRAND.nameEn}`,
    },
    description: t('heroBody'),
    // The home page's own canonical and hreflang, which used to be declared by
    // the layout and so, wrongly, by every other page too.
    alternates: {
      canonical: canonical(SITE_URL, ROUTES.home, isArabic(locale) ? 'ar' : 'en'),
      languages: Object.fromEntries(
        alternates(SITE_URL, ROUTES.home).map((link) => [link.hrefLang, link.href]),
      ),
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const tf = await getTranslations('format');
  const tk = await getTranslations('catalog');

  const [home, discounted] = await Promise.all([
    getHome({ locale, revalidate: 300 }),
    // `getStore` throws when the API fails; the home page only loses the band.
    getStore({ locale, revalidate: 300, perPage: OFFERS, filters: { onSale: 'true' } }).catch(
      () => null,
    ),
  ]);
  const offers = (discounted?.products ?? [])
    .filter((card) => card.price.discountPercent !== null)
    .slice(0, OFFERS);
  const offersHref = `${ROUTES.store}?onSale=1`;

  const faq = ([1, 2, 3, 4, 5] as const).map((n) => ({
    q: t(`faq${n}Q`),
    a: t(`faq${n}A`),
  }));

  const href = (path: string): string => (isArabic(locale) ? path : `/${locale}${path}`);

  // One slide per family. Each links to its category when the catalog has
  // one (matched by slug prefix, as the category marks are), else the store.
  const slides = FAMILY_ART.map((art) => {
    const category = home?.categories.find((entry) => entry.slug.startsWith(art.family));
    return {
      key: art.family,
      name: t(`slides.${art.family}.name`),
      title: t(`slides.${art.family}.title`),
      body: t(`slides.${art.family}.body`),
      cta: t(`slides.${art.family}.cta`),
      href: href(category ? category.href : ROUTES.store),
      image: { src: art.src, width: art.width, height: art.height },
    };
  });

  // Shortcuts for a phone, whose header has no navigation row.
  const quick = home
    ? [
        ...(offers.length > 0
          ? [{ key: 'offers', label: t('offersShort'), href: href(offersHref), offer: true }]
          : []),
        ...home.categories
          .filter((entry) => QUICK_CATEGORIES.includes(entry.slug))
          .map((entry) => ({
            key: entry.slug,
            label: entry.name,
            href: href(entry.href),
            offer: false,
          })),
        ...(home.newest.length > 0
          ? [
              {
                key: 'newest',
                label: t('newestTitle'),
                href: href(`${ROUTES.store}?sort=newest`),
                offer: false,
              },
            ]
          : []),
      ]
    : [];

  // One graph, one script tag. Assembled through buildGraph so a second
  // Product/ItemList/Article entity on the same page throws in development —
  // the legacy store shipped two conflicting Product blocks per page and
  // therefore got no rich results at all.
  //
  // The single ItemList is the best-seller row, and it is emitted only when
  // that row has something in it: an ItemList of zero items is a claim about
  // nothing.
  const rail = home && home.bestSellers.length > 0 ? home.bestSellers : null;
  // The Organization and WebSite nodes are emitted by the layout, on every
  // page, so they are not repeated here.
  const graph = buildGraph([
    jsonld.faqPage(faq),
    rail
      ? jsonld.itemList({
          url: `${SITE_URL}${href(ROUTES.home)}`,
          name: t('bestSellersTitle'),
          items: rail.map((card, index) => ({
            url: `${SITE_URL}${href(ROUTES.product(card.slug))}`,
            name: card.name,
            position: index + 1,
          })),
        })
      : null,
  ]);

  const posts = home?.posts ?? [];

  const benefits = [
    { key: 'Genuine', icon: <KeyIcon /> },
    { key: 'Delivery', icon: <DownloadIcon /> },
    { key: 'Warranty', icon: <ShieldCheckIcon size={24} /> },
    { key: 'Support', icon: <HeadsetIcon /> },
  ] as const;

  const showcase = [
    { key: 'best', label: t('bestSellersTitle'), cards: home?.bestSellers ?? [] },
    { key: 'newest', label: t('newestTitle'), cards: home?.newest ?? [] },
  ]
    .filter((entry) => entry.cards.length > 0)
    .map((entry) => ({
      key: entry.key,
      label: entry.label,
      panel: (
        <>
          <div className="panel-head">
            {entry.key === 'best' ? <p>{t('bestSellersBody')}</p> : null}
            <MoreLink
              href={href(entry.key === 'best' ? ROUTES.store : `${ROUTES.store}?sort=newest`)}
              label={t('viewAll')}
            />
          </div>
          <Cards cards={entry.cards} locale={locale} swipe />
        </>
      ),
    }));

  const byCategory = (home?.rails ?? []).map((entry) => ({
    key: entry.slug,
    label: entry.name,
    panel: (
      <div className="category-panel">
        <div className="panel-head">
          {entry.headline ? <p>{entry.headline}</p> : null}
          <MoreLink
            href={href(entry.href)}
            label={`${t('viewAll')} (${String(entry.productCount)})`}
          />
        </div>
        <Cards cards={entry.products} locale={locale} />
      </div>
    ),
  }));

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph }} />

      {home?.isPreview ? <p className="preview-bar">{t('previewNotice')}</p> : null}

      {quick.length > 1 ? (
        <nav className="quick-links" aria-label={t('quickLabel')}>
          <ul>
            {quick.map((entry) => (
              <li key={entry.key}>
                <Link href={entry.href} className={`chip${entry.offer ? ' chip-offer' : ''}`}>
                  {entry.offer ? <TagIcon size={18} /> : null}
                  <span>{entry.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {/* --- hero: a slide per product family, the kit's mint card ----------- */}
      <div className="section hero-section">
        <HeroSlider slides={slides}>
          <Link href={href(ROUTES.goldenWarranty)} className="btn btn-outline">
            {t('heroCtaSecondary')}
          </Link>
        </HeroSlider>
      </div>

      {home === null ? (
        <section className="section">
          <p className="notice">{t('emptyCatalog')}</p>
        </section>
      ) : (
        <>
          {/* --- categories, each with the logos of what it sells ------------- */}
          {home.categories.length > 0 ? (
            <MotionFadeIn>
              <section className="section" aria-labelledby="categories-title">
                <header className="section-head">
                  <h2 id="categories-title">{t('categoriesTitle')}</h2>
                  <MoreLink href={href(ROUTES.store)} label={t('viewAll')} />
                </header>
                <ul className="category-grid">
                  {home.categories.map((category) => (
                    <li key={category.slug}>
                      <Link href={href(category.href)} className="category">
                        <CategoryLogos slug={category.slug} />
                        <span className="category-text">
                          <span className="category-name">{category.name}</span>
                          <span className="category-count">
                            {tk('productCount', { count: category.productCount })}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </MotionFadeIn>
          ) : null}

          {/* --- offers: only products the catalog really discounts ----------- */}
          {offers.length > 0 ? (
            <div className="band band-offers">
              <MotionFadeIn>
                <section className="section" aria-labelledby="offers-title">
                  <header className="section-head">
                    <h2 id="offers-title" className="offers-title">
                      <TagIcon size={26} />
                      <span>{t('offersTitle')}</span>
                    </h2>
                    <MoreLink href={href(offersHref)} label={t('offersAll')} />
                  </header>
                  <Cards cards={offers} locale={locale} swipe />
                </section>
              </MotionFadeIn>
            </div>
          ) : null}

          {/* --- what sells and what is new, in one place ---------------------- */}
          {showcase.length > 0 ? (
            <div className="band band-soft">
              <MotionFadeIn>
                <section className="section" aria-labelledby="showcase-title">
                  {showcase.length > 1 ? (
                    <>
                      <h2 id="showcase-title" className="visually-hidden">
                        {t('showcaseLabel')}
                      </h2>
                      <Tabs label={t('showcaseLabel')} look="titles" entries={showcase} />
                    </>
                  ) : (
                    <>
                      <h2 id="showcase-title" className="tab-title is-active">
                        {showcase[0]?.label}
                      </h2>
                      {showcase[0]?.panel}
                    </>
                  )}
                </section>
              </MotionFadeIn>
            </div>
          ) : null}

          {/* --- one row of products per category, behind the category's name --- */}
          {byCategory.length > 0 ? (
            <MotionFadeIn>
              <section className="section by-category" aria-labelledby="by-category-title">
                <header className="section-head">
                  <h2 id="by-category-title">{t('byCategoryTitle')}</h2>
                </header>
                {byCategory.length > 1 ? (
                  <Tabs label={t('byCategoryTitle')} look="chips" entries={byCategory} />
                ) : (
                  <>
                    <h3 className="by-category-only">{byCategory[0]?.label}</h3>
                    {byCategory[0]?.panel}
                  </>
                )}
              </section>
            </MotionFadeIn>
          ) : null}
        </>
      )}

      {/* --- the four promises ------------------------------------------------ */}
      <MotionFadeIn>
        <section className="section trust" aria-labelledby="trust-title">
          <h2 id="trust-title" className="visually-hidden">
            {t('trustTitle')}
          </h2>
          <ul className="trust-grid">
            {benefits.map((entry) => (
              <li key={entry.key} className="benefit">
                <span className="iconbox" aria-hidden="true">
                  {entry.icon}
                </span>
                <div>
                  <h3>{t(`trust${entry.key}Title`)}</h3>
                  {/* The sentence is the part a buyer can act on. A phone shows
                      the four titles; the same answers are in the steps and the
                      questions further down. */}
                  <p>{t(`trust${entry.key}Body`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </MotionFadeIn>

      {home && home.brands.length > 0 ? (
        <section className="section brands" aria-labelledby="brands-title">
          <header className="section-head">
            <h2 id="brands-title">{t('brandsTitle')}</h2>
          </header>
          <ul className="brand-strip">
            {home.brands.map((brand) => (
              <li key={brand.slug}>
                <Link href={href(brand.href)}>{brand.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* --- the dark promo panel: the Golden Warranty ------------------------ */}
      <MotionFadeIn>
        <section className="section" aria-labelledby="promo-title">
          <div className="promo">
            <div className="promo-content">
              <span className="promo-icon" aria-hidden="true">
                <ShieldCheckIcon size={26} />
              </span>
              <p className="eyebrow">{t('promoEyebrow')}</p>
              <h2 id="promo-title">{t('promoTitle')}</h2>
              <p>{t('promoBody')}</p>
              <div className="hero-actions">
                <Link href={href(ROUTES.goldenWarranty)} className="btn btn-light">
                  <ArrowIcon />
                  <span>{t('promoCta')}</span>
                </Link>
              </div>
            </div>
            <div className="promo-art" aria-hidden="true">
              <ShieldCheckIcon size={160} />
            </div>
          </div>
        </section>
      </MotionFadeIn>

      {/* --- how it works: the kit's tinted band with three numbered steps ----- */}
      <MotionFadeIn>
        <div className="band band-tint">
          <section className="section steps" aria-labelledby="steps-title">
            <header className="section-head">
              <h2 id="steps-title">{t('stepsTitle')}</h2>
            </header>
            <ol className="steps-grid">
              {([1, 2, 3] as const).map((step) => (
                <li key={step} className="step">
                  <span className="stepnum" dir="ltr">
                    {`0${String(step)}`}
                  </span>
                  <div>
                    <h3>{t(`step${step}Title`)}</h3>
                    <p>{t(`step${step}Body`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </MotionFadeIn>

      {/* --- the questions, beside the blog ------------------------------------
          The FAQ is rendered as text, and the same objects feed the FAQPage node
          above, so the markup cannot answer a question the page does not show.
          The blog is absent on the English home page, because the posts are
          Arabic and the API does not pretend otherwise; the questions then take
          the full width. */}
      <MotionFadeIn>
        <div className={`section home-end${posts.length > 0 ? ' has-posts' : ''}`}>
          {/* First in the document because a phone shows it first; a desktop puts
              it in the second column. */}
          {posts.length > 0 ? (
            <section className="home-posts" aria-labelledby="posts-title">
              <header className="section-head">
                <h2 id="posts-title">{t('postsTitle')}</h2>
                <MoreLink href={href(ROUTES.blog)} label={t('postsAll')} />
              </header>
              <ul>
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link href={href(ROUTES.post(post.slug))} className="home-post">
                      <ArticleArt
                        hero={post.hero}
                        iconSize={32}
                        sizes="(max-width: 767px) 256px, 96px"
                      />
                      <span className="home-post-text">
                        <strong>{post.title}</strong>
                        <span className="home-post-more">
                          {post.readingMinutes > 0
                            ? readingLabel(post.readingMinutes, tf)
                            : t('postRead')}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="home-faq" aria-labelledby="faq-title">
            <header className="section-head">
              <h2 id="faq-title">{t('faqTitle')}</h2>
            </header>
            <div className="faq-list">
              {faq.map((item) => (
                <details key={item.q} className="faqrow">
                  <summary>
                    <span>{item.q}</span>
                    <span className="faq-toggle" aria-hidden="true">
                      <PlusIcon />
                    </span>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </MotionFadeIn>
    </main>
  );
}

/** "View all", with the forward arrow. */
function MoreLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="section-more">
      <span>{label}</span>
      <ArrowIcon size={18} />
    </Link>
  );
}

/** A row of product cards; with `swipe`, a phone scrolls it sideways instead of stacking it. */
function Cards({
  cards,
  locale,
  swipe = false,
}: {
  cards: CatalogCard[];
  locale: string;
  swipe?: boolean;
}) {
  return (
    <div className={`grid home-row${swipe ? ' grid-swipe' : ''}`}>
      {cards.map((card) => (
        <ProductCard key={card.slug} card={card} locale={locale} />
      ))}
    </div>
  );
}
