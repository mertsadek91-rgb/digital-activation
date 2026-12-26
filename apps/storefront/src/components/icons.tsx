import type { ReactNode } from 'react';

/**
 * The store's icons, drawn rather than downloaded.
 *
 * The site this replaces shipped 226 requests and took 17.4 seconds to finish
 * loading, and a good share of that was image files doing the work of a shape.
 * These are inline SVG: they cost no request, they scale to any density, they
 * take their colour from the text around them, and they are diffable text in
 * the repository rather than binaries somebody has to open an editor to change.
 *
 * Two rules hold throughout. Every icon is `aria-hidden` and carries no title,
 * because each one sits beside a real label — an icon that announces itself
 * next to the word it illustrates reads the word twice to a screen reader. And
 * every stroke is `currentColor`, so one icon works on the utility bar, in the
 * menu and on a dark ground without a second copy.
 */
function Svg({ children, size = 20 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function MenuIcon() {
  return (
    <Svg size={18}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function CartIcon() {
  return (
    <Svg>
      <path d="M3 4h2l2.2 10.4a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 8H6" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17" cy="19.5" r="1.3" />
    </Svg>
  );
}

export function UserIcon() {
  return (
    <Svg size={17}>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
    </Svg>
  );
}

/** A headset, not a handset: the old site's own mark for "somebody answers". */
export function SupportIcon() {
  return (
    <Svg size={17}>
      <path d="M5 13v-1a7 7 0 0 1 14 0v1" />
      <rect x="3" y="13" width="3.5" height="5.5" rx="1.4" />
      <rect x="17.5" y="13" width="3.5" height="5.5" rx="1.4" />
      <path d="M19 18.5v.6a2.4 2.4 0 0 1-2.4 2.4H13" />
    </Svg>
  );
}

/** A paper plane, which is what the old site puts beside its address. */
export function MailIcon() {
  return (
    <Svg size={17}>
      <path d="M21 4 3 10.6l7 2.8 2.8 7z" />
      <path d="M21 4 10 13.4" />
    </Svg>
  );
}

export function ChevronIcon() {
  return (
    <Svg size={14}>
      <path d="M7 10l5 5 5-5" />
    </Svg>
  );
}

export function CloseIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M18 6L6 18M6 6l12 12" />
    </Svg>
  );
}

export function SearchIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Svg>
  );
}

export function ShieldCheckIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </Svg>
  );
}

export function BoltIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </Svg>
  );
}

export function CheckIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M20 6L9 17l-5-5" />
    </Svg>
  );
}

/**
 * WhatsApp.
 *
 * Filled rather than stroked, because it is the one mark here that has to be
 * recognised at a glance with no label beside it — the floating button is a
 * circle and a glyph and nothing else.
 */
export function WhatsAppIcon({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2m0 1.8a8.2 8.2 0 1 1-4.2 15.2l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 0 1 12 3.8"
      />
      <path
        fill="currentColor"
        d="M9.1 7.3c-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.8.4s-1 1-1 2.4 1 2.8 1.2 3 2 3.2 4.9 4.3c2.4 1 2.9.8 3.4.7s1.6-.6 1.8-1.3.2-1.2.2-1.3l-.6-.4-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.4 7.4 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.5l.4-.5.3-.4v-.5z"
      />
    </svg>
  );
}

export function TelegramIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8-1.7 8.01c-.13.57-.47.71-.95.44l-2.6-1.92-1.25 1.21c-.14.14-.26.26-.53.26l.19-2.64 4.81-4.35c.21-.19-.05-.29-.32-.1l-5.95 3.75-2.56-.8c-.56-.17-.57-.56.12-.83l10-3.85c.46-.17.87.11.74.87z" />
    </svg>
  );
}

/* --- category marks -------------------------------------------------------- */

/**
 * One mark per product family, on its own ground.
 *
 * Plain geometry in each family's recognisable colour — enough for somebody
 * scanning a menu to find Windows without reading, which is the whole job of
 * an icon in a category list. The home page's category tiles show the makers'
 * own logos instead (`category-logos.tsx`, owner request, TASK-0153) and fall
 * back to these for a category that has none.
 */
const MARKS: Record<string, { fill: string; path: ReactNode }> = {
  windows: {
    fill: '#0f7ec8',
    path: (
      <>
        <rect x="4" y="4.5" width="6.6" height="6.6" rx="0.6" />
        <rect x="13.4" y="4.5" width="6.6" height="6.6" rx="0.6" />
        <rect x="4" y="13.9" width="6.6" height="6.6" rx="0.6" />
        <rect x="13.4" y="13.9" width="6.6" height="6.6" rx="0.6" />
      </>
    ),
  },
  office: {
    fill: '#d8481f',
    path: (
      <>
        <path d="M13.5 3.2 5.5 6v12l8 2.8 5-2V5.2z" opacity="0.35" />
        <path d="M13.5 3.2v17.6l-8-2.8V6z" />
      </>
    ),
  },
  adobe: {
    fill: '#d81c26',
    path: (
      <>
        <path d="M9.6 3.5 3 20.5h4l1.3-3.6h4.2L9.6 3.5z" />
        <path d="M14.4 3.5 21 20.5h-4.2l-3.6-9.6z" opacity="0.55" />
      </>
    ),
  },
  autodesk: {
    fill: '#1a1a1a',
    path: (
      <>
        <path d="M3.5 17.5 12 5.5l3.4 4.8-4.6 7.2z" />
        <path d="M13.6 12.6 17 17.5h-6.8z" opacity="0.5" />
      </>
    ),
  },
  antivirus: {
    fill: '#1f9d55',
    path: (
      <>
        <path d="M12 3 5 5.8v6c0 4 3 7.3 7 9.2 4-1.9 7-5.2 7-9.2v-6z" opacity="0.35" />
        <path d="m8.6 12.2 2.4 2.4 4.4-4.6" stroke="currentColor" strokeWidth="2" fill="none" />
      </>
    ),
  },
  subscriptions: {
    fill: '#e0a21a',
    path: <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z" />,
  },
  wordpress: {
    fill: '#3f5b70',
    path: (
      <>
        <circle cx="12" cy="12" r="9" opacity="0.3" />
        <path d="m6.5 8.5 2.8 8 1.8-5.2-1-2.8zm6.4 0 2.8 8 2-8h-2l-1.2 5z" />
      </>
    ),
  },
  seo: {
    fill: '#0f8f86',
    path: (
      <>
        <path d="M4 19.5h16" opacity="0.4" />
        <path d="m4.5 16 4.3-4.8 3.2 2.6 6.4-7" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M15 6.5h3.8v3.8" stroke="currentColor" strokeWidth="2" fill="none" />
      </>
    ),
  },
  code: {
    fill: '#6b4fc4',
    path: (
      <path
        d="m8.6 7.5-4.4 4.6 4.4 4.6M15.4 7.5l4.4 4.6-4.4 4.6"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="none"
      />
    ),
  },
};

/**
 * Which mark a category gets.
 *
 * By family rather than one per slug: six of the sixteen categories are
 * Windows editions and licences, and six identical Windows marks in a row is
 * exactly right — they are the same product family, and a menu that gave each
 * its own invented glyph would be inventing a distinction the catalog does not
 * make.
 */
function markFor(slug: string): keyof typeof MARKS {
  if (slug.startsWith('windows')) return 'windows';
  if (slug === 'office') return 'office';
  if (slug === 'adobe') return 'adobe';
  if (slug === 'autodesk') return 'autodesk';
  if (slug === 'antivirus') return 'antivirus';
  if (slug === 'subscriptions') return 'subscriptions';
  if (slug === 'wordpress') return 'wordpress';
  if (slug === 'seo-tools') return 'seo';
  return 'code';
}

export function CategoryMark({ slug, size = 26 }: { slug: string; size?: number }) {
  const mark = MARKS[markFor(slug)];
  if (!mark) return null;

  return (
    <span className="cat-mark" style={{ color: mark.fill }}>
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
        <g fill="currentColor">{mark.path}</g>
      </svg>
    </span>
  );
}

/* --- the three steps ------------------------------------------------------- */

/**
 * One drawing per step of buying something here.
 *
 * The old store illustrated its three steps with raster art. These say the
 * same thing in the same place at a fraction of the weight, and they say *our*
 * three steps rather than a stock set: choose a licence, pay, activate — which
 * is the sequence this shop actually puts somebody through, and the third one
 * is a key because that is literally what arrives.
 */
export function StepMark({ step }: { step: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width="56"
      height="56"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {step === 1 ? (
        /* A list with one line picked out. */
        <>
          <rect x="10" y="12" width="44" height="40" rx="5" opacity="0.35" />
          <path d="M18 24h20M18 32h28M18 40h14" />
          <circle cx="46" cy="40" r="7" fill="currentColor" opacity="0.18" stroke="none" />
          <path d="m43 40 2.4 2.4L50 37.5" />
        </>
      ) : null}

      {step === 2 ? (
        /* A card, and the band across it that says it is one. */
        <>
          <rect x="8" y="16" width="48" height="32" rx="5" opacity="0.35" />
          <path d="M8 26h48" strokeWidth="3.2" />
          <path d="M17 38h10" />
        </>
      ) : null}

      {step === 3 ? (
        /* The key itself. */
        <>
          <circle cx="24" cy="40" r="9" />
          <path d="m30.6 33.4 16-16" />
          <path d="m39.5 24.5 4.6 4.6M44.5 19.5l4.6 4.6" />
        </>
      ) : null}
    </svg>
  );
}

/* --- what the shop promises ------------------------------------------------ */

/**
 * The four marks in the footer's promise strip.
 *
 * They were an empty tinted square each, which reads as a picture that failed
 * to load rather than as a design. Drawn in the same stroke weight as the rest
 * so the footer belongs to the same family as the header.
 */
export function PromiseMark({ kind }: { kind: 'warranty' | 'delivery' | 'price' | 'support' }) {
  return (
    <Svg size={19}>
      {kind === 'warranty' ? (
        <>
          <path d="M12 2.8 4.8 5.4v6.1c0 4.1 3 7.5 7.2 9.4 4.2-1.9 7.2-5.3 7.2-9.4V5.4z" />
          <path d="m9 11.9 2.2 2.2 4.1-4.3" />
        </>
      ) : null}
      {kind === 'delivery' ? (
        /* A bolt: the licence arrives by email, in minutes. */
        <path d="M13.4 2.5 5 13.2h5.4l-.8 8.3L18 10.8h-5.4z" />
      ) : null}
      {kind === 'price' ? (
        <>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M14.6 9.1a3 3 0 0 0-2.6-1.2c-1.6 0-2.7.8-2.7 2s1 1.7 2.7 2 2.9.9 2.9 2.1-1.2 2.1-2.9 2.1a3.1 3.1 0 0 1-2.7-1.3M12 6.2v11.6" />
        </>
      ) : null}
      {kind === 'support' ? (
        <>
          <path d="M5 13v-1a7 7 0 0 1 14 0v1" />
          <rect x="3.2" y="13" width="3.4" height="5.4" rx="1.4" />
          <rect x="17.4" y="13" width="3.4" height="5.4" rx="1.4" />
        </>
      ) : null}
    </Svg>
  );
}

/* --- the specification grid ------------------------------------------------ */

/**
 * A mark per row of the product's specification table.
 *
 * The store this replaces draws the same table with the same six-ish rows, and
 * it is the most useful block on its product page: somebody buying a licence is
 * deciding on the term, the device count and how it activates, and those three
 * answers are what the page exists to give. It drew them as image icons pulled
 * from a plugin; these are the same idea at no request cost.
 *
 * Keyed by what the row *means* rather than by position, so a product that has
 * no activation email to ask for simply has no `email` row and nothing shifts.
 */
export type SpecKind =
  'term' | 'devices' | 'activation' | 'delivery' | 'supply' | 'platform' | 'warranty' | 'email';

export function SpecMark({ kind }: { kind: SpecKind }) {
  return (
    <Svg size={20}>
      {kind === 'term' ? (
        <>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M12 7.2V12l3.2 1.9" />
        </>
      ) : null}
      {kind === 'devices' ? (
        <>
          <rect x="2.6" y="4.6" width="13.4" height="9.6" rx="1.4" />
          <path d="M6.4 18.4h6.2" />
          <rect x="17.2" y="9.4" width="4.2" height="9.4" rx="1.2" />
        </>
      ) : null}
      {kind === 'activation' ? (
        /* A key, which is literally what most of this catalog sells. */
        <>
          <circle cx="8" cy="15.6" r="3.4" />
          <path d="m10.6 13.2 8-8M16.4 7.4l2 2M14.2 9.6l2 2" />
        </>
      ) : null}
      {kind === 'delivery' ? (
        <>
          <rect x="2.8" y="5.4" width="18.4" height="13.2" rx="1.8" />
          <path d="m3.4 7 8.6 5.8L20.6 7" />
        </>
      ) : null}
      {kind === 'supply' ? (
        <>
          <path d="M3.4 8.4 12 3.6l8.6 4.8v7.2L12 20.4l-8.6-4.8z" />
          <path d="M3.4 8.4 12 13.2l8.6-4.8M12 13.2v7.2" />
        </>
      ) : null}
      {kind === 'platform' ? (
        <>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M3.4 12h17.2M12 3.4a13 13 0 0 1 0 17.2 13 13 0 0 1 0-17.2" />
        </>
      ) : null}
      {kind === 'warranty' ? (
        <>
          <path d="M12 2.8 4.8 5.4v6.1c0 4.1 3 7.5 7.2 9.4 4.2-1.9 7.2-5.3 7.2-9.4V5.4z" />
          <path d="m9 11.9 2.2 2.2 4.1-4.3" />
        </>
      ) : null}
      {kind === 'email' ? (
        <>
          <path d="M12 3.4a8.6 8.6 0 1 0 4.6 15.9" />
          <circle cx="12" cy="12" r="3.4" />
          <path d="M15.4 12v1.9a2.6 2.6 0 0 0 5.2 0V12" />
        </>
      ) : null}
    </Svg>
  );
}

/* --- the quantity stepper -------------------------------------------------- */

/**
 * Plus and minus, at the stroke weight of everything else.
 *
 * A stepper rather than a dropdown because that is what the old page has and
 * because a select for "how many" opens a list of twenty identical numbers on
 * a phone to move from one to two.
 */
export function PlusIcon() {
  return (
    <Svg size={16}>
      <path d="M12 5.4v13.2M5.4 12h13.2" />
    </Svg>
  );
}

export function MinusIcon() {
  return (
    <Svg size={16}>
      <path d="M5.4 12h13.2" />
    </Svg>
  );
}

export function BrandLogoIcon({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="#148576" />
      <g fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="11.5" cy="20.5" r="4.2" />
        <path d="M14.7 17.3 L23 9" />
        <path d="M19.4 12.6 L21.8 15" />
        <path d="M22.3 9.7 L24.6 12" />
      </g>
    </svg>
  );
}

export function StcPayIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 72 32"
      className={className}
      width="52"
      height="22"
      aria-label="stc pay"
      role="img"
    >
      <title>stc pay</title>
      <rect width="72" height="32" rx="6" fill="#4f008c" />
      <text
        x="36"
        y="21"
        fontFamily="sans-serif"
        fontWeight="800"
        fontSize="13"
        fill="#ffffff"
        textAnchor="middle"
        letterSpacing="0.4"
      >
        stc pay
      </text>
    </svg>
  );
}

export function XIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function GlobeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

export function CreditCardIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

/* --- a product with no photograph ------------------------------------------ */

/**
 * Which family a product belongs to, from its slug.
 *
 * The same nine marks the category menu uses, matched against a product slug
 * rather than a category one — `norton-360-deluxe` and `office-2024-word-bind-mac`
 * carry their family in their name, and the product's own category is not on
 * the card.
 *
 * Exported because the placeholder below is not the only thing that wants it.
 */
export function familyOf(slug: string): keyof typeof MARKS {
  const s = slug.toLowerCase();
  if (s.includes('windows-server') || s.startsWith('windows')) return 'windows';
  if (s.includes('office') || s.includes('microsoft-365')) return 'office';
  if (s.includes('adobe') || s.includes('acrobat') || s.includes('creative-cloud')) return 'adobe';
  if (s.includes('autodesk') || s.includes('autocad')) return 'autodesk';
  if (
    s.includes('norton') ||
    s.includes('eset') ||
    s.includes('mcafee') ||
    s.includes('kaspersky') ||
    s.includes('antivirus') ||
    s.includes('security')
  ) {
    return 'antivirus';
  }
  if (s.includes('canva') || s.includes('subscription') || s.includes('365'))
    return 'subscriptions';
  if (s.includes('wordpress') || s.includes('elementor')) return 'wordpress';
  if (s.includes('seo')) return 'seo';
  return 'code';
}

/**
 * What a product page shows when there is no photograph of the product.
 *
 * Twenty of the sixty-eight products on this store have no image and never
 * will from the migration: the shop it replaces never photographed them. Both
 * the card and the gallery answered that with the words "لا صورة" — which on a
 * live shop does not read as "no photograph", it reads as broken.
 *
 * So: a drawing of the thing actually being sold. None of these products is a
 * physical object; every one is a licence delivered by email, and a licence
 * card carrying the family's mark is a more truthful picture of it than a box
 * shot would be. It is unmistakably a graphic — nobody can take it for a
 * photograph of a product — which is the point. It claims nothing.
 *
 * Drawn from the slug so it is stable: the same product gets the same card
 * every time, and two products in the same family look like siblings.
 */
export function ProductGlyph({ slug, label }: { slug: string; label?: string }) {
  const mark = MARKS[familyOf(slug)];

  return (
    <svg
      className="product-glyph"
      viewBox="0 0 320 320"
      role="img"
      aria-label={label ?? ''}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {/* The card. A rounded panel with a notch at the top, which is the shape
          every activation card in this catalog's real photographs has. */}
      <rect x="54" y="42" width="212" height="236" rx="16" className="glyph-card" />
      <rect x="132" y="30" width="56" height="16" rx="8" className="glyph-notch" />

      {/* The family mark, centred and large. `MARKS` paths are drawn on a 24px
          grid, so the group is scaled rather than the paths rewritten. */}
      <g transform="translate(112 96) scale(4)" fill={mark?.fill ?? 'currentColor'}>
        {mark?.path}
      </g>

      {/* Two rules standing in for the licence key, which is what arrives. Not
          a fake key: no characters, because a shape that looked like a key
          would be read as one. */}
      <rect x="92" y="216" width="136" height="9" rx="4.5" className="glyph-line" />
      <rect
        x="112"
        y="236"
        width="96"
        height="9"
        rx="4.5"
        className="glyph-line glyph-line-short"
      />
    </svg>
  );
}

/* --- the UI Kit's set (07_Handoff/source/assets/icons), 24px, 1.75 stroke --- */

export function HeartIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </Svg>
  );
}

export function DownloadIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
    </Svg>
  );
}

export function GridIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </Svg>
  );
}

export function HeadsetIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M3 14v-3a9 9 0 0 1 18 0v3M3 11h4v8H3Zm14 0h4v8h-4ZM21 19c0 3-6 3-6 3" />
    </Svg>
  );
}

export function InfoIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 11v6M12 7h.01" />
    </Svg>
  );
}

export function KeyIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <circle cx="8" cy="8" r="5" />
      <circle cx="8" cy="8" r="1.5" />
      <path d="m12 12 9 9-3 1-1-4-3-1-2-5" />
    </Svg>
  );
}

export function LockIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <rect x="4" y="10" width="16" height="12" rx="2" />
      <path d="M8 10V6a4 4 0 0 1 8 0v4" />
    </Svg>
  );
}

export function FileIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M14 2H5v20h14V7Z" />
      <path d="M14 2v5h5M8 12h8M8 16h6" />
    </Svg>
  );
}

export function TagIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M3 4v7.5L12.5 21 21 12.5 11.5 3H4a1 1 0 0 0-1 1Z" />
      <circle cx="7.75" cy="7.75" r="1.25" />
    </Svg>
  );
}

export function BookIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M12 5c-3-3-9-2-9-2v16s6-1 9 2c3-3 9-2 9-2V3s-6-1-9 2Zm0 0v16" />
    </Svg>
  );
}

/**
 * The forward arrow, which points the way the text runs: it is drawn
 * pointing right and the Arabic page mirrors it with `[dir='rtl'] .icon-flip`.
 */
export function ArrowIcon({ size = 20 }: { size?: number }) {
  return (
    <span className="icon-flip">
      <Svg size={size}>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </Svg>
    </span>
  );
}

/**
 * A chevron that points right (the kit's `chevron`). The one above points
 * down, for menus; this one is for "next" controls, and the stylesheet
 * mirrors it for "previous" and for the Arabic page.
 */
export function ChevronRightIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="m9 5 7 7-7 7" />
    </Svg>
  );
}

export function FilterIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M4 6h16M4 12h16M4 18h16" />
      <circle cx="8" cy="6" r="2" fill="currentColor" stroke="none" />
      <circle cx="16" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="10" cy="18" r="2" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function StarIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" />
    </svg>
  );
}

export function WarningIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="m12 2 11 19H1Z" />
      <path d="M12 8v6M12 17h.01" />
    </Svg>
  );
}

/** The kit's bin, for a cart row's remove button. */
export function TrashIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </Svg>
  );
}

/** The kit's copy mark: two overlapping sheets. */
export function CopyIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg size={size}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a1 1 0 0 1 1-1h10" />
    </Svg>
  );
}

/**
 * Sign out: a door with the arrow leaving it. Drawn leaving to the right and
 * mirrored by `.icon-flip` on the Arabic page, like every arrow that points
 * the way the text runs.
 */
export function LogoutIcon({ size = 20 }: { size?: number }) {
  return (
    <span className="icon-flip">
      <Svg size={size}>
        <path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" />
      </Svg>
    </span>
  );
}

/** A gift box, for the referral entry in the account menu. */
export function GiftIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z" />
    </Svg>
  );
}

/** The kit's receipt mark, for an order's line. */
export function ReceiptIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />
    </Svg>
  );
}

/** An envelope, for the email field: the kit's mail mark beside an address. */
export function EnvelopeIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </Svg>
  );
}

/** The kit's house, for the bottom navigation's first slot. */
export function HomeIcon({ size = 22 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M3 11 12 4l9 7" />
      <path d="M5 10v10h5v-6h4v6h5V10" />
    </Svg>
  );
}
