import { CategoryMark } from './icons';

/**
 * The software makers' logos on the home page's category tiles (owner request,
 * TASK-0153): what each category actually sells, one logo or a square of four.
 *
 * All of them are cells of one local 30 KB picture, `public/home/vendor-logos.webp`,
 * so twelve tiles cost one request and nothing is asked of another origin.
 * The logos are their owners' trademarks and only name the products sold.
 * Sources: Wikimedia Commons, and simple-icons for McAfee, SketchUp, Archicad,
 * Rhinoceros, Adobe, VMware, Canva, CCleaner, n8n, Miro and CorelDRAW.
 */

/** The cells of the picture, in order. Every cell is the same square. */
const CELLS = [
  'office',
  'windows',
  'server',
  'visual-studio',
  'microsoft',
  'autodesk',
  'eset',
  'norton',
  'kaspersky',
  'parallels',
  'mcafee',
  'sketchup',
  'archicad',
  'rhinoceros',
  'adobe',
  'vmware',
  'canva',
  'ccleaner',
  'n8n',
  'miro',
  'coreldraw',
] as const;
type Vendor = (typeof CELLS)[number];

const LOGOS: Record<string, readonly Vendor[]> = {
  office: ['office'],
  windows: ['windows'],
  'windows-10': ['windows'],
  'windows-11': ['windows'],
  'windows-server': ['server'],
  'windows-server-cal': ['server'],
  'windows-server-rds-cal': ['server'],
  antivirus: ['eset', 'norton', 'mcafee', 'kaspersky'],
  'graphic-programs': ['sketchup', 'archicad', 'rhinoceros', 'adobe'],
  'seo-tools': ['parallels', 'vmware', 'norton', 'coreldraw'],
  subscriptions: ['canva', 'ccleaner', 'n8n', 'miro'],
  autodesk: ['autodesk'],
  adobe: ['adobe'],
  coreldraw: ['coreldraw'],
  'visual-studio': ['visual-studio'],
  microsoft: ['microsoft'],
};

/** Decorative: the category's name is beside it. An unknown category keeps its drawn mark. */
export function CategoryLogos({ slug }: { slug: string }) {
  const vendors = Object.hasOwn(LOGOS, slug) ? LOGOS[slug] : undefined;
  return (
    <span className="category-logos" aria-hidden="true">
      {vendors ? (
        vendors.map((vendor) => (
          <span
            key={vendor}
            className="vendor-logo"
            style={{
              backgroundPositionX: `${String((CELLS.indexOf(vendor) / (CELLS.length - 1)) * 100)}%`,
            }}
          />
        ))
      ) : (
        <CategoryMark slug={slug} size={28} />
      )}
    </span>
  );
}
