import { ROUTES } from '@da/contracts/constants';
import type { Metadata } from 'next';
import { Link } from '../../../components/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Breadcrumbs } from '../../../components/breadcrumbs';
import { CategoryLogos } from '../../../components/category-logos';
import { SearchIcon } from '../../../components/icons';
import { Pagination } from '../../../components/pagination';
import { ProductCard } from '../../../components/product-card';
import { isArabic } from '../../../i18n/locale';
import { getCollections, searchProducts } from '../../../lib/api';

/**
 * Search results, after the kit's search page (`04_Inner_Pages/*\/search`
 * and `component_empty_search`, TASK-0103).
 *
 * The page this store did not have. Browsing seventy-three products by
 * category is fine for somebody discovering what is sold here; it is the wrong
 * shape entirely for the visitor who arrives knowing they want Office 2021,
 * which on a software store is most of them.
 *
 * Server-rendered like every other list, so a result is a URL that can be sent
 * to support or bookmarked. It is `noindex` all the same: a search-result page
 * in an index is a thin page competing with the product pages it links to.
 *
 * When nothing matches, or nothing was asked yet, the page offers the
 * shelves (TASK-0154). When nothing matches it also says so with the kit's
 * empty state, because a dead end with no way forward is the same
 * mistake the 404 page was built to stop making.
 */
const PER_PAGE = 24;

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const q = first((await searchParams).q).trim();
  const t = await getTranslations({ locale, namespace: 'search' });

  return {
    title: q ? t('metaTitleQuery', { q }) : t('searchStore'),
    // Not a suggestion. A results page is thin by construction and competes
    // with the products it links to.
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('search');
  const tc = await getTranslations('common');
  const tk = await getTranslations('catalog');
  const th = await getTranslations('contact');

  const ar = isArabic(locale);
  const prefix = ar ? '' : `/${locale}`;
  const search = await searchParams;
  const q = first(search.q).trim();
  const page = Math.max(1, Number.parseInt(first(search.page), 10) || 1);

  const results = q
    ? await searchProducts({ locale, q, page, perPage: PER_PAGE })
    : { q: '', products: [], total: 0, page: 1, perPage: PER_PAGE };
  const nothingToShow = results !== null && results.total === 0;
  // Optional here: without the shelves the page still has its two buttons.
  const shelves = nothingToShow
    ? ((await getCollections({ locale })) ?? [])
        .filter((shelf) => shelf.productCount > 0)
        .slice(0, 8)
    : [];

  const band = (
    <div className="page-band">
      <div className="shell">
        <Breadcrumbs
          items={[
            { name: tc('home'), href: `${prefix}/` },
            { name: t('heading'), href: `${prefix}${ROUTES.search}` },
          ]}
        />
        <header className="page-head">
          <h1>{q ? t('results') : t('searchStore')}</h1>
          {q ? (
            <p className="lede">
              {t.rich('forQuery', { q, strong: (chunks) => <strong>{chunks}</strong> })}
            </p>
          ) : (
            <p className="lede">{t('hint')}</p>
          )}
        </header>
      </div>
    </div>
  );

  // The API being unreachable is not "no results" — saying so would tell the
  // visitor their product does not exist when it does.
  if (!results) {
    return (
      <main className="catalog-page listing-page">
        {band}
        <div className="shell">
          <p className="notice">{t('unavailable')}</p>
          <p className="missing-actions">
            <Link className="btn btn-primary" href={`${prefix}${ROUTES.store}`}>
              {t('browseStore')}
            </Link>
          </p>
        </div>
      </main>
    );
  }

  const lastPage = Math.max(1, Math.ceil(results.total / PER_PAGE));
  const href = (next: number): string =>
    `${prefix}${ROUTES.search}?q=${encodeURIComponent(q)}${next > 1 ? `&page=${String(next)}` : ''}`;

  return (
    <main className="catalog-page listing-page">
      {band}

      <div className="shell">
        {q && results.total > 0 ? (
          <div className="store-bar">
            <p className="result-count">{t('resultCount', { count: results.total })}</p>
          </div>
        ) : null}

        {q && results.total === 0 ? (
          <div className="empty-state">
            <span className="iconbox empty-state-icon" aria-hidden="true">
              <SearchIcon size={40} />
            </span>
            <h2>{t('noResults')}</h2>
            <p>{t('hint')}</p>
            <p className="missing-actions">
              <Link className="btn btn-primary" href={`${prefix}${ROUTES.store}`}>
                {t('browseStore')}
              </Link>
              <Link className="btn btn-outline" href={`${prefix}${ROUTES.contact}`}>
                {t('askUs')}
              </Link>
            </p>
          </div>
        ) : null}

        {shelves.length > 0 ? (
          <section className="shelf-tiles" aria-labelledby="shelf-tiles-title">
            <h2 id="shelf-tiles-title">{tk('categories')}</h2>
            <ul>
              {shelves.map((shelf) => (
                <li key={shelf.slug}>
                  <Link href={`${prefix}${ROUTES.collection(shelf.slug)}`}>
                    <CategoryLogos slug={shelf.slug} />
                    <span className="shelf-text">
                      <span className="category-name">{shelf.name}</span>
                      <span className="category-count">
                        {tk('productCount', { count: shelf.productCount })}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {results.products.length > 0 ? (
          <div className="grid">
            {results.products.map((card, index) => (
              <ProductCard key={card.slug} card={card} locale={locale} priority={index < 2} />
            ))}
          </div>
        ) : null}

        <Pagination page={page} lastPage={lastPage} hrefFor={href} />

        {results.products.length > 0 ? (
          <aside className="listing-help">
            <div>
              <h2>{th('helpTitle')}</h2>
              <p>{th('helpBody')}</p>
            </div>
            <Link className="btn btn-outline" href={`${prefix}${ROUTES.contact}`}>
              {t('askUs')}
            </Link>
          </aside>
        ) : null}
      </div>
    </main>
  );
}
