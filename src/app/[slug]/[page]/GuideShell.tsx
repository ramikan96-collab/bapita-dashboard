"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Business, Service } from "@/types";
import type { CopyLang, GuideCopy } from "@/lib/brand-copy";
import { StayOverlay } from "../booking/StayOverlay";
import { translations } from "../translations";
import { LangToggle } from "../_shared/LangToggle";
import { ThemeFooter } from "../_shared/ThemeFooter";
import { FontLoader } from "../_shared/FontLoader";
import { LineIcon } from "../_shared/LineIcon";
import { resolveFont } from "../_shared/fonts";
import { useExternalCta } from "../_shared/useExternalCta";
import { pagePalette, themeKey } from "../_shared/pageTheme";

interface Props {
  business: Business;
  services: Service[];
  guide: GuideCopy;
  /** Fixed by the URL: the toggle loads the other URL instead of switching in place. */
  lang: CopyLang;
  homeHref: string;
  langHrefs: Record<CopyLang, string>;
}

/** A reading page in the same look as the unit pages (PageShell). */
export function GuideShell({ business, services, guide, lang, homeHref, langHrefs }: Props) {
  const [overlayOpen, setOverlayOpen] = useState(false);

  const t = translations[lang];
  const isRtl = lang === "he";
  const theme = themeKey(business.template_style);
  const P = pagePalette(theme);
  const accent = business.accent_color || (theme === "dark" ? "#B8862A" : P.text);
  const headingFont = resolveFont(business.heading_font, "system-ui, sans-serif");
  const bodyFont = resolveFont(business.body_font, "system-ui, sans-serif");

  const { cta, handledExternally } = useExternalCta(business, t, lang, { stayMode: true });

  const h2 = { fontFamily: headingFont, fontSize: 20, fontWeight: 700, color: P.text, margin: "0 0 14px" };
  const text = { margin: 0, fontSize: 16, lineHeight: 1.75 };
  const list = { ...text, paddingInlineStart: 20, listStyle: "disc", display: "grid", gap: 8 };
  const card = { border: `1px solid ${P.border}`, borderRadius: P.radius, background: P.surface, padding: "14px 16px" };

  return (
    <div dir={isRtl ? "rtl" : "ltr"} style={{ background: P.bg, color: P.text, minHeight: "100vh", fontFamily: bodyFont }}>
      <FontLoader fonts={[business.heading_font, business.body_font]} />
      <LangToggle lang={lang} setLang={() => {}} hrefs={langHrefs} {...(P.dark ? { variant: "bordered" as const } : {})} />

      <main style={{ maxWidth: 820, margin: "0 auto", padding: "72px 20px 64px", display: "grid", gap: 36 }}>
        <div>
          <Link href={homeHref} style={{ color: P.muted, textDecoration: "none", fontSize: 14 }}>
            {t.page.back(business.name)}
          </Link>
          <h1 style={{ fontFamily: headingFont, fontSize: 30, fontWeight: 800, lineHeight: 1.25, color: P.text, margin: "14px 0 16px" }}>
            {guide.h1}
          </h1>
          <p style={text}>{guide.intro}</p>
          {guide.image && (
            // Portrait photo: shown whole, narrower than the column so it does not fill a desktop screen.
            <Image
              src={guide.image.src}
              alt={guide.image.alt}
              width={guide.image.width}
              height={guide.image.height}
              sizes="(max-width: 520px) 100vw, 480px"
              loading="eager"
              style={{ display: "block", width: "100%", maxWidth: 480, height: "auto", margin: "24px auto 0", borderRadius: P.radius }}
            />
          )}
        </div>

        <section>
          <h2 style={{ ...h2, display: "flex", alignItems: "center", gap: 10 }}>
            {guide.features.icon && (
              <span style={{ color: accent }}>
                <LineIcon name={guide.features.icon} size={24} />
              </span>
            )}
            {guide.features.heading}
          </h2>
          <ul style={list}>
            {guide.features.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section>
          <h2 style={h2}>{guide.units.heading}</h2>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {guide.units.items.map((u) => (
              <li key={u.page} style={{ ...card, lineHeight: 1.6 }}>
                <Link href={`${homeHref}/${u.page}`} style={{ color: accent, fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>
                  {u.name}
                </Link>
                : {u.text}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 style={h2}>{guide.nearby.heading}</h2>
          <ul style={list}>
            {guide.nearby.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        {guide.note && (
          <section>
            <h2 style={h2}>{guide.note.heading}</h2>
            <p style={text}>{guide.note.text}</p>
          </section>
        )}

        <section>
          <h2 style={h2}>{guide.faq.heading}</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {guide.faq.items.map((f) => (
              <div key={f.q} style={card}>
                <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 600 }}>{f.q}</h3>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: P.muted }}>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <button
            type="button"
            onClick={() => { if (!handledExternally()) setOverlayOpen(true); }}
            style={{ background: accent, color: P.onAccent, border: "none", borderRadius: 999, padding: "15px 40px", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: headingFont }}
          >
            {guide.button}
          </button>
        </div>
      </main>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "0 20px 40px" }}>
        <ThemeFooter
          business={business}
          accent={accent}
          colors={{ text: P.text, muted: P.muted, surface: P.surface, border: P.border }}
          socialShape="circle"
          socialBg={P.surface}
          iconColor={P.text}
          footerLabel={t.footer.poweredBy}
          brandLabel={t.footer.brand}
          privacyLabel={t.footer.privacy}
          termsLabel={t.footer.terms}
          lang={lang}
          topBorder
        />
      </div>

      {cta.mode === "native" && overlayOpen && (
        <StayOverlay
          business={business}
          units={services}
          unit={null}
          onClose={() => setOverlayOpen(false)}
          accentColor={accent}
          darkColor={P.text}
          bgColor={P.bg}
          lang={lang}
        />
      )}
    </div>
  );
}
