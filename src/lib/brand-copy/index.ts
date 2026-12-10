/**
 * Per-business "brand copy" packs: approved SEO copy in both languages, kept in
 * code next to the page that renders it. The packs themselves are listed in
 * ./registry (server side); this file is types and helpers only, safe to import
 * from client components without shipping every pack to every page.
 *
 * A business with a pack gets real, server-rendered language URLs —
 * book.bapita.com/<slug> is English, /<slug>/he is Hebrew, and the same for
 * every published extra page (/<slug>/he/<page>). Everyone else keeps the one
 * bilingual URL with the client-side toggle, untouched.
 *
 * Copy comes verbatim from the marketing side (Debby) after Rami's approval.
 * Do not reword it here; a string that does not fit the UI goes back to them.
 */

export type CopyLang = "en" | "he";

export interface FaqItem {
  q: string;
  a: string;
  /** A link to a guide page after the answer (home FAQ, showcase layout only). */
  link?: GuideLink;
}

export interface HomeCopy {
  title: string;
  description: string;
  h1: string;
  intro: string;
  about: string;
  location: string;
  /** A link to a guide page, placed inside `location` (showcase layout only). */
  locationLink?: InlineLink;
  faq: FaqItem[];
  /** Alt for the hero and the share image. */
  heroAlt: string;
}

export interface GuideLink {
  lead: string;
  label: string;
  arrow: string;
  /** Guide slug it points to, in the same language. */
  page: string;
}

export interface InlineLink extends GuideLink {
  /** Sentence of the paragraph the link follows, exactly as written there. */
  after: string;
}

/**
 * A text page that lives only in the pack: no database row, so it is not in the
 * site's navigation. Served at /<slug>/<guide> and /<slug>/he/<guide>, for stay
 * businesses (its button opens the stay booking flow).
 */
export interface GuideCopy {
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** One photo under the intro. `src` is a file in /public. */
  image?: { src: string; width: number; height: number; alt: string };
  features: { heading: string; icon?: ShowcaseIcon; items: string[] };
  /** Each links to that unit's extra page (`page`) in the same language. */
  units: { heading: string; items: { page: string; name: string; text: string }[] };
  nearby: { heading: string; items: string[] };
  note?: { heading: string; text: string };
  faq: { heading: string; items: FaqItem[] };
  button: string;
}

export interface UnitCopy {
  title: string;
  description: string;
  intro: string;
  /** Page heading, when it should say more than the unit's name. */
  h1?: string;
  /** A second paragraph under the intro. */
  more?: string;
}

/** Line icons a showcase highlight can carry (see _shared/LineIcon). */
export type ShowcaseIcon = "parking" | "wifi" | "pets" | "washer" | "clock" | "key";

/**
 * Opt-in "showcase" layout for a stay business on the dark theme: photo grid at
 * the top, a sticky booking box beside the content on desktop, one booking bar
 * on phones. A pack without this keeps the regular dark page.
 */
export interface ShowcaseCopy {
  /** Brand name for the phone header, where the full name does not fit. */
  shortName: string;
  /** Logo files in /public, background removed: the mark alone and the full lockup. */
  logo: { mark: string; full: string };
  /**
   * Photos for the top grid, in order, by the same keys as `alts`. A key whose
   * photo is gone is skipped and the grid is topped up from the unit galleries.
   */
  mosaic: string[];
  /** The short facts row under the intro. */
  highlights: { icon: ShowcaseIcon; label: Record<CopyLang, string> }[];
}

export interface BrandCopy {
  /** Brand name in both languages: header, H1 area, title suffix, JSON-LD, og:site_name. */
  name: string;
  /** Other names the business goes by. JSON-LD `alternateName` only, never shown. */
  alternateNames?: string[];
  /** One unit's own wording for an amenity tag: by service id, then amenity key. */
  amenityLabels?: Record<string, Record<string, Record<CopyLang, string>>>;
  /** Date this copy last changed. Feeds sitemap lastmod. */
  updated: string;
  /**
   * The hero rating line only ever shows Google's live numbers. Without them it
   * falls back to the theme's neutral line rather than a hand-typed rating.
   */
  googleRatingOnly: boolean;
  home: Record<CopyLang, HomeCopy>;
  /** Keyed by extra-page slug. */
  units: Record<string, Record<CopyLang, UnitCopy>>;
  /** Keyed by URL slug. */
  guides?: Record<string, Record<CopyLang, GuideCopy>>;
  /**
   * Photo alt text keyed by storage file name, minus the upload timestamp and
   * extension: "1790000109112-afe526d7-1.jpg" is "afe526d7-1".
   */
  alts: Record<string, Record<CopyLang, string>>;
  /** Present = the business renders the showcase layout (stay businesses only). */
  showcase?: ShowcaseCopy;
}

/** True when a storage URL's file name is `key` or ends with "-<key>" (same rule as photoAlt). */
export function photoMatchesKey(src: string, key: string): boolean {
  const base = src.split("?")[0].split("/").pop()?.replace(/\.[a-z0-9]+$/i, "") ?? "";
  return !!base && (base === key || base.endsWith(`-${key}`));
}

/**
 * Path of a business page in one language: "/<slug>[/he][/<page>]".
 * English keeps the bare URL that is already indexed.
 */
export function langPath(slug: string, lang: CopyLang, page?: string | null): string {
  return `/${slug}${lang === "he" ? "/he" : ""}${page ? `/${page}` : ""}`;
}

/**
 * Alt text for a storage URL. The file's base name either IS the key
 * ("1791580157783-0") or ends with "-<key>" ("1790000109112-afe526d7-1"), so
 * "afe526d7-1" can never match "afe526d7-11".
 */
export function photoAlt(copy: BrandCopy | null | undefined, src: string | null | undefined, lang: CopyLang): string | undefined {
  if (!copy || !src) return undefined;
  const base = src.split("?")[0].split("/").pop()?.replace(/\.[a-z0-9]+$/i, "") ?? "";
  if (!base) return undefined;
  for (const [key, alt] of Object.entries(copy.alts)) {
    if (base === key || base.endsWith(`-${key}`)) return alt[lang];
  }
  return undefined;
}
