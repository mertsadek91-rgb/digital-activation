import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import type { AppLocale } from '@da/contracts';
import { alternatesIn, buildGraph, canonical, jsonld } from '@da/seo';

import { Blocks } from '../../../components/blocks';
import { Breadcrumbs } from '../../../components/breadcrumbs';
import { InfoIcon } from '../../../components/icons';
import { isArabic, resolveLocale } from '../../../i18n/locale';
import { getPage } from '../../../lib/api';
import { goneOrRedirect } from '../../../lib/gone';
import { notFoundMetadata, pageTitle, robotsMeta } from '../../../lib/seo';

/**
 * Editorial pages: the warranty, the policies, whatever is written next.
 *
 * A catch-all, and last in the routing order by construction — every real
 * route above it (`/store`, `/cart`, `/collections/[slug]`, …) is a more
 * specific match, so this only sees paths nothing else claimed. That makes it
 * both the page renderer and the 404: a path with no Page row behind it is not
 * found, which is the same answer the router would have given anyway.
 *
 * One URL per page in both languages. The API falls back to the other locale
 * when a translation has not been written, because answering in the wrong
 * language beats a 404 on a page the header links to in both.
 *
 * What that fallback must not do is pretend. `/en/privacy` and `/en/terms`
 * both answer 200 with Arabic bodies today, because no English text exists for
 * either — and the page said nothing about it. An English-speaking customer was
 * handed a privacy policy and terms of use they could not read, with no sign
 * that a translation was missing rather than that the shop writes its legal
 * pages in Arabic on purpose.
 *
 * So the page says so, in the language that was asked for, and marks the body
 * with the language it is actually in so a screen reader and a browser's
 * translate prompt both get it right. The canonical follows the content rather
 * than the URL: two URLs serving one Arabic document are one page, and telling
 * a crawler otherwise earns a duplicate rather than a second listing.
 */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://digital-activation.com';

interface Props {
  params: Promise<{ locale: string; slug: string[] }>;
}

/** `['golden-warranty']` → `golden-warranty`. Nested paths are not pages yet. */
function slugFor(segments: string[]): string | null {
  return segments.length === 1 ? (segments[0] ?? null) : null;
}

/**
 * The languages this page has actually been written in.
 *
 * The API falls back to whichever row exists, and says which one it served.
 * So a page served in the other language is known to exist in that one only;
 * a page served in the language asked for exists in the other as well only if
 * asking for that one does not fall back too. That second question is the same
 * cached request the other locale's visitors make, not a new one.
 *
 * Declaring both unconditionally paired `/en/privacy` with `/privacy` as
 * translations of each other while both served the same Arabic text.
 */
async function writtenIn(slug: string, served: AppLocale): Promise<AppLocale[]> {
  const other: AppLocale = isArabic(served) ? 'en' : 'ar';
  const counterpart = await getPage(slug, { locale: other });
  return counterpart?.locale === other ? ['ar', 'en'] : [served];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const key = slugFor(slug);
  const page = key ? await getPage(key, { locale }) : null;
  if (!page) return notFoundMetadata(locale);

  const path = `/${page.slug}`;
  // The locale the body is in, which is not always the one that was asked for.
  const served = resolveLocale(page.locale);
  const links = alternatesIn(SITE_URL, path, await writtenIn(page.slug, served));

  return {
    title: pageTitle(page.seo.title ?? page.title),
    description: page.seo.description,
    robots: robotsMeta(process.env.NEXT_PUBLIC_SITE_URL),
    alternates: {
      canonical: canonical(SITE_URL, path, served),
      languages: Object.fromEntries(links.map((link) => [link.hrefLang, link.href])),
    },
  };
}

export default async function ContentPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const key = slugFor(slug);
  const page = key ? await getPage(key, { locale }) : null;
  // Narrowed by hand: `goneOrRedirect` never returns, but TypeScript cannot
  // see that through an awaited `Promise<never>`.
  if (!page) {
    await goneOrRedirect(`/${slug.join('/')}`, locale);
    notFound();
  }

  const t = await getTranslations('contentPage');
  const tc = await getTranslations('common');
  const ar = isArabic(locale);
  const prefix = ar ? '' : `/${locale}`;
  // Requested against served. Equal on every page that has been translated.
  const served = resolveLocale(page.locale);
  const translated = served === resolveLocale(locale);
  // The link to the served version names that version in its own language —
  // "النسخة العربية" on the English page — so it reads from the served
  // locale's messages, not the page's.
  const tServed = await getTranslations({ locale: served, namespace: 'contentPage' });
  const url = new URL(`${prefix}/${page.slug}`, SITE_URL).toString();

  // The FAQ blocks become FAQPage markup — the one part of a page like this
  // that can be quoted directly into a search result. `buildGraph` refuses a
  // second FAQPage, so they are merged into one rather than emitted per block.
  const questions = page.blocks.flatMap((block) => (block.type === 'faq' ? block.items : []));

  const graph = buildGraph([
    jsonld.breadcrumbs([
      { name: tc('home'), url: new URL(`${prefix}/`, SITE_URL).toString() },
      { name: page.title, url },
    ]),
    questions.length > 0 ? jsonld.faqPage(questions) : null,
  ]);

  // The kit's `policy` page: the band with the breadcrumb and the title, then
  // one column of text (TASK-0108). The date is the row's own, so a reader
  // can tell a policy that changed last week from one nobody has touched.
  const updated = page.updatedAt.slice(0, 10);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph }} />

      <div className="page-band reading-band">
        <div className="shell">
          <Breadcrumbs
            items={[
              { name: tc('home'), href: `${prefix}/` },
              { name: page.title, href: `${prefix}/${page.slug}`, lang: served },
            ]}
          />
          <header className="page-head">
            {/* In the language it is written in: on /en/terms the title is
                Arabic, and the page's own font and direction would mis-set it. */}
            <h1 lang={served} dir={isArabic(served) ? 'rtl' : 'ltr'}>
              {page.title}
            </h1>
          </header>
          <p className="content-updated">
            {t.rich('updated', {
              date: updated,
              time: (chunks) => <time dateTime={updated}>{chunks}</time>,
            })}
          </p>
        </div>
      </div>

      <main className="shell content-page">
        {translated ? null : (
          <p className="notice-untranslated">
            <InfoIcon size={20} />
            <span>
              {t('untranslated')}{' '}
              <a href={`${isArabic(served) ? '' : '/en'}/${page.slug}`} hrefLang={served}>
                {tServed('ownVersion')}
              </a>
            </span>
          </p>
        )}

        {/* `lang` and `dir` follow the text, not the route: an Arabic body inside
          an English page is still Arabic, and saying otherwise mis-renders the
          punctuation and tells a screen reader to read it in the wrong voice. */}
        <div className="prose" lang={served} dir={isArabic(served) ? 'rtl' : 'ltr'}>
          <Blocks blocks={page.blocks} />
        </div>
      </main>
    </>
  );
}
