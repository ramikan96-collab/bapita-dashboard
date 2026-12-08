import type { Business, Service } from "@/types";
import { resolveCanonical } from "@/lib/canonical";
import { shouldNoindex, NOINDEX_ROBOTS } from "@/lib/noindex";
import { langPath, photoAlt, type BrandCopy, type CopyLang, type GuideCopy } from "@/lib/brand-copy";
import { GuideShell } from "./GuideShell";

// A guide page from the brand copy pack (see GuideCopy). extra-page.tsx loads
// the business and hands over here, before it looks for a database page.

interface Guide {
  slug: string;
  pageSlug: string;
  lang: CopyLang;
  business: Business;
  copy: BrandCopy;
  guide: GuideCopy;
}

function urls({ slug, pageSlug, lang, business }: Guide) {
  const at = (path?: string) => resolveCanonical(slug, business, path).pageUrl;
  const en = at(pageSlug);
  const he = at(`he/${pageSlug}`);
  return { en, he, self: lang === "he" ? he : en, parent: at(lang === "he" ? "he" : undefined) };
}

export function renderGuide(props: Guide & { services: Service[] }) {
  const { slug, pageSlug, lang, business, copy, guide, services } = props;
  const { self, parent } = urls(props);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: guide.h1,
      url: self,
      inLanguage: lang,
      description: guide.description,
      isPartOf: { "@type": "WebSite", name: copy.name, url: parent },
    },
    // Every question and answer below is visible on the page without clicking.
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: guide.faq.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <GuideShell
        business={business}
        services={services}
        guide={guide}
        lang={lang}
        homeHref={langPath(slug, lang)}
        langHrefs={{ en: langPath(slug, "en", pageSlug), he: langPath(slug, "he", pageSlug) }}
      />
    </>
  );
}

export function guideMetadata(props: Guide) {
  const { slug, lang, business, copy, guide } = props;
  const { en, he, self } = urls(props);
  const { title, description } = guide;
  const image = business.hero_image_url || `${resolveCanonical(slug, business).canonicalBase}/og-image.png`;

  return {
    title,
    description,
    ...(shouldNoindex(slug, business.status) && { robots: NOINDEX_ROBOTS }),
    alternates: { canonical: self, languages: { en, he, "x-default": en } },
    openGraph: {
      title,
      description,
      url: self,
      siteName: copy.name,
      locale: lang === "he" ? "he_IL" : "en_US",
      alternateLocale: [lang === "he" ? "en_US" : "he_IL"],
      images: [{ url: image, width: 1200, height: 630, alt: photoAlt(copy, image, lang) ?? guide.h1 }],
      type: "website" as const,
    },
    twitter: { card: "summary_large_image" as const, title, description, images: [image] },
  };
}
