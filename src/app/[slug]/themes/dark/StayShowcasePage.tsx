"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Oswald } from "next/font/google";
import type { Business, Service } from "@/types";
import { getSocialProof } from "@/lib/social-proof";
import { groupedGallery, hasWeekendRate, unitPhotos, ungroupedPhotos } from "@/lib/stay";
import { amenityLabels } from "@/lib/amenities";
import { langPath, photoAlt, photoMatchesKey, type BrandCopy, type ShowcaseCopy } from "@/lib/brand-copy";
import { SmartImg } from "@/components/SmartImg";
import { StayOverlay } from "../../booking/StayOverlay";
import { SectionGallery } from "../../components/gallery/SectionGallery";
import { SectionGalleryGrouped } from "../../components/gallery/SectionGalleryGrouped";
import { Lightbox } from "../../components/gallery/Lightbox";
import { SectionLocation } from "../../components/SectionLocation";
import { SectionReviews } from "../../components/SectionReviews";
import { translations, type Lang } from "../../translations";
import { StarIcon, WaIcon } from "../../_shared/icons";
import { LineIcon } from "../../_shared/LineIcon";
import { LangToggle } from "../../_shared/LangToggle";
import { ThemeFooter } from "../../_shared/ThemeFooter";
import { resolveFont } from "../../_shared/fonts";
import { FontLoader } from "../../_shared/FontLoader";
import { useExternalCta } from "../../_shared/useExternalCta";
import { PageLink } from "../../_shared/PageLink";
import { buildPageLinks, type LinkablePage } from "../../_shared/pageLinks";
import { PhotoAltProvider } from "../../_shared/photoAlt";

/**
 * Showcase layout: the dark theme's colours and type, laid out like a stay
 * listing. Photo grid on top (a swipe row on phones), content on the left and a
 * sticky booking box on the right from 1024px, one booking bar at the bottom
 * below that. Rendered instead of DarkPage only for a stay business whose brand
 * copy pack has a `showcase` block, so every other dark page is untouched.
 *
 * Booking still goes through StayOverlay: the box only picks the unit and opens
 * it, so availability, pricing and the request flow are the same code as before.
 */

const D = {
  bg: "#0D0D0D",
  surface: "#181818",
  raised: "#222222",
  text: "#F0F0F0",
  muted: "#888888",
  border: "rgba(255,255,255,0.08)",
};

/** Where the booking box appears and the bottom bar goes away. Keep in step with the CSS below. */
const DESKTOP_QUERY = "(min-width: 1024px)";
const MOSAIC_SIZE = 5;
const MAX_CARD_AMENITIES = 4;

const oswald = Oswald({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

interface Props {
  business: Business;
  services: Service[];
  pages?: LinkablePage[];
  copy: BrandCopy;
  showcase: ShowcaseCopy;
}

/**
 * Top-grid photos: the pack's picks in order, then topped up one photo per unit
 * in turn so every unit shows up before any unit shows twice.
 */
function pickMosaic(all: string[], groups: string[][], keys: string[]): string[] {
  const out: string[] = [];
  for (const key of keys) {
    const hit = all.find((src) => photoMatchesKey(src, key));
    if (hit && !out.includes(hit)) out.push(hit);
    if (out.length === MOSAIC_SIZE) return out;
  }
  const longest = Math.max(0, ...groups.map((g) => g.length));
  for (let i = 0; i < longest && out.length < MOSAIC_SIZE; i++) {
    for (const g of groups) {
      const src = g[i];
      if (src && !out.includes(src)) out.push(src);
      if (out.length === MOSAIC_SIZE) break;
    }
  }
  return out;
}

function SectionTitle({ id, title, href, headingFont }: { id?: string; title: string; href: string | null; headingFont: string }) {
  return (
    <PageLink href={href}>
      <h2 id={id} className="sc-h2" style={{ fontFamily: headingFont }}>{title}</h2>
    </PageLink>
  );
}

export function StayShowcasePage({ business, services, pages, copy, showcase }: Props) {
  const [lang, setLang] = useState<Lang>((business.default_lang as Lang) || "en");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayUnit, setOverlayUnit] = useState<Service | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const t = translations[lang];
  const isRtl = lang === "he";
  const home = copy.home[lang];
  // The location paragraph is split after one sentence to take the guide link.
  const link = business.slug ? home.locationLink : undefined;
  const cut = link && home.location.includes(link.after) ? home.location.indexOf(link.after) + link.after.length : -1;
  const langHrefs = business.slug ? { en: langPath(business.slug, "en"), he: langPath(business.slug, "he") } : null;
  const altFor = (src: string) => photoAlt(copy, src, lang);
  const pageLinks = buildPageLinks(business, pages, lang === "he" ? "/he" : "");

  const accent = business.accent_color || "#C9A24A";
  const waNumber = business.whatsapp_number?.replace(/\D/g, "");
  const displayName = copy.name;
  const headingFont = resolveFont(business.heading_font, oswald.style.fontFamily);
  const bodyFont = resolveFont(business.body_font, "'Inter', system-ui, sans-serif");
  const showStats = business.show_stats !== false;
  const socialProofText = getSocialProof(business, isRtl, t.social.happyGuests);

  const { cta, handledExternally } = useExternalCta(business, t, lang, { stayMode: true, fallback: t.stay.heroCta });
  const ctaLabel = cta.label;

  // Photos: unit galleries in unit order, then anything unassigned.
  const photoGroups = useMemo(() => groupedGallery(business, services), [business, services]);
  const { slides, mosaicCount } = useMemo(() => {
    const groups = photoGroups.map((g) => g.photos);
    const all = Array.from(new Set(groups.flat()));
    const ordered = all.length ? all : business.hero_image_url ? [business.hero_image_url] : [];
    const mosaic = pickMosaic(ordered, groups, showcase.mosaic);
    return { slides: [...mosaic, ...ordered.filter((src) => !mosaic.includes(src))], mosaicCount: mosaic.length };
  }, [photoGroups, business.hero_image_url, showcase.mosaic]);
  const photoCount = slides.length;

  const showImageGallery = business.show_gallery !== false && Array.isArray(business.gallery_images) && business.gallery_images.length > 0;
  const groupedView = business.gallery_grouped !== false && photoGroups.length > 1;
  const galleryPhotos = ungroupedPhotos(business);
  const showGallerySection = showImageGallery && (galleryPhotos.length > 0 || groupedView);
  const showReviews = business.show_reviews !== false && ((business.google_reviews?.length ?? 0) > 0 || !!business.google_review_link);
  const showLocation = business.show_location !== false && !!business.address;
  const showAbout = business.show_about !== false && !!home.about;
  const showFaq = home.faq.length > 0;

  const prices = services.map((s) => s.price).filter((p): p is number => typeof p === "number" && p > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const maxGuests = Math.max(0, ...services.map((s) => s.max_guests ?? 0));
  const selected = services.find((s) => s.id === selectedId) ?? null;
  const unitName = (s: Service) => (isRtl && s.name_he ? s.name_he : s.name);

  function openBooking(unit: Service | null) {
    if (handledExternally(unit?.id)) return;
    setOverlayUnit(unit);
    setOverlayOpen(true);
  }
  function closeOverlay() {
    setOverlayOpen(false);
    setOverlayUnit(null);
  }
  // On desktop a unit's button picks it in the booking box; below that there is
  // no box, so the same button opens booking for that unit straight away.
  function onUnitAction(unit: Service) {
    // An external-CTA business has no unit picker in the box, so it always hands off.
    if (cta.mode === "native" && window.matchMedia(DESKTOP_QUERY).matches) setSelectedId(unit.id);
    else openBooking(unit);
  }
  function onTrackScroll() {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    // scrollLeft runs negative under dir=rtl.
    setSlide(Math.min(photoCount - 1, Math.round(Math.abs(el.scrollLeft) / el.clientWidth)));
  }

  return (
    <PhotoAltProvider value={altFor}>
      <div
        className={`sc-root ${oswald.className}`}
        dir={isRtl ? "rtl" : "ltr"}
        style={{ "--sc-accent": accent, fontFamily: bodyFont } as CSSProperties}
      >
        <FontLoader fonts={[business.heading_font, business.body_font]} />
        <style>{CSS}</style>

        <svg className="sc-grain" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <filter id="sc-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#sc-grain)" />
        </svg>

        {/* Header */}
        <header className="sc-header">
          <a href="#top" className="sc-brand" aria-label={displayName}>
            <span className="sc-badge">
              <Image src={showcase.logo.mark} alt={displayName} width={40} height={38} />
            </span>
            {/* Latin brand name on the Hebrew page too: dir="auto" keeps it reading left to right. */}
            <span dir="auto" className="sc-name sc-name-full" style={{ fontFamily: headingFont }}>{displayName}</span>
            <span dir="auto" className="sc-name sc-name-short" style={{ fontFamily: headingFont }}>{showcase.shortName}</span>
          </a>
          <nav className="sc-nav" aria-label={displayName}>
            {services.length > 0 && business.show_services !== false && <a href="#places">{t.showcase.navPlaces}</a>}
            {showGallerySection && <a href="#photos">{t.showcase.navPhotos}</a>}
            {showLocation && <a href="#location">{t.location.title}</a>}
            {showFaq && <a href="#faq">{t.faq.title}</a>}
          </nav>
          <LangToggle lang={lang} setLang={setLang} variant="bordered" inline hrefs={langHrefs} flags />
        </header>

        <div id="top" className="sc-top">
          {/* Name, headline, rating */}
          <div className="sc-wrap sc-title">
            <p dir="auto" className="sc-brandname" style={{ fontFamily: headingFont, textAlign: isRtl ? "right" : "left" }}>{displayName}</p>
            <h1 className="sc-h1" style={{ fontFamily: headingFont }}>{home.h1}</h1>
            <div className="sc-meta">
              {showStats && (
                business.google_review_link ? (
                  <a href={business.google_review_link} target="_blank" rel="noopener noreferrer" className="sc-meta-item">
                    <span className="sc-stars">{[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} size={13} color="currentColor" />)}</span>
                    {socialProofText}
                  </a>
                ) : (
                  <span className="sc-meta-item">
                    <span className="sc-stars">{[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} size={13} color="currentColor" />)}</span>
                    {socialProofText}
                  </span>
                )
              )}
              {business.address && (
                <span className="sc-meta-item"><span className="sc-ic"><LineIcon name="pin" size={17} /></span>{business.address}</span>
              )}
              {services.length > 1 && maxGuests > 0 && (
                <span className="sc-meta-item"><span className="sc-ic"><LineIcon name="users" size={17} /></span>{t.showcase.unitsSummary(services.length, maxGuests)}</span>
              )}
            </div>
          </div>

          {/* Photos: a grid of five on wider screens, a swipe row on phones */}
          {photoCount > 0 && (
            <div className="sc-gallery">
              <div
                ref={trackRef}
                onScroll={onTrackScroll}
                className={`sc-track${mosaicCount < MOSAIC_SIZE ? " sc-track-few" : ""}`}
                role="region"
                aria-roledescription="carousel"
                aria-label={t.showcase.navPhotos}
              >
                {slides.map((src, i) => (
                  <button key={src} type="button" className="sc-slide" onClick={() => setLightbox(i)} aria-label={t.showcase.openPhoto(i + 1, photoCount)}>
                    <SmartImg
                      src={src}
                      maxWidth={i === 0 ? 640 : 420}
                      sizes={i === 0 ? "(min-width: 768px) 600px, 100vw" : "(min-width: 768px) 300px, 100vw"}
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : undefined}
                      alt={altFor(src) ?? displayName}
                      style={{ objectPosition: business.image_focal?.[src] || "center" }}
                    />
                  </button>
                ))}
              </div>
              <span className="sc-count" aria-hidden="true">{slide + 1} / {photoCount}</span>
              {photoCount > 1 && (
                <button type="button" className="sc-all" onClick={() => setLightbox(0)}>
                  <LineIcon name="grid" size={16} />{t.showcase.showAll(photoCount)}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="sc-wrap sc-cols">
          <main className="sc-main">
            <p className="sc-lead">{home.intro}</p>

            {showcase.highlights.length > 0 && (
              <ul className="sc-facts">
                {showcase.highlights.map((h) => (
                  <li key={h.icon + h.label.en}>
                    <span className="sc-fact-ic"><LineIcon name={h.icon} size={19} /></span>
                    {h.label[lang]}
                  </li>
                ))}
              </ul>
            )}

            {services.length > 0 && business.show_services !== false && (
              <section className="sc-sec" id="places">
                <SectionTitle title={t.stay.sectionTitle} href={pageLinks.section("services")} headingFont={headingFont} />
                <div className="sc-units">
                  {services.map((unit) => {
                    const photos = unitPhotos(business, unit.id);
                    const cover = photos[0] ?? business.hero_image_url ?? null;
                    const name = unitName(unit);
                    const desc = isRtl && unit.description_he ? unit.description_he : unit.description;
                    const amenities = amenityLabels(unit.amenities, isRtl ? "he" : "en", copy.amenityLabels?.[unit.id]);
                    const shown = amenities.slice(0, MAX_CARD_AMENITIES);
                    const href = pageLinks.service(unit.id);
                    const isSel = unit.id === selectedId;
                    const coverImg = cover ? (
                      <>
                        <Image src={cover} alt={altFor(cover) ?? name} fill sizes="(min-width: 640px) 240px, 100vw" style={{ objectFit: "cover", objectPosition: business.image_focal?.[cover] || "center" }} />
                        {photos.length > 1 && <span className="sc-unit-count">{t.stay.photos(photos.length)}</span>}
                      </>
                    ) : null;
                    return (
                      <article key={unit.id} className={`sc-unit${isSel ? " is-sel" : ""}`}>
                        {coverImg && (href ? (
                          <Link href={href} className="sc-unit-ph" tabIndex={-1} aria-hidden>{coverImg}</Link>
                        ) : (
                          <button type="button" className="sc-unit-ph" onClick={() => openBooking(unit)} aria-label={`${t.stay.check}: ${name}`}>{coverImg}</button>
                        ))}
                        <div className="sc-unit-body">
                          <h3 className="sc-unit-name"><PageLink href={href} inline>{name}</PageLink></h3>
                          {desc && <p className="sc-unit-desc">{desc}</p>}
                          <p className="sc-unit-sub">
                            {unit.max_guests ? t.stay.sleeps(unit.max_guests) : null}
                            {unit.min_nights && unit.min_nights > 1 ? ` · ${t.stay.minNights(unit.min_nights)}` : null}
                          </p>
                          {shown.length > 0 && (
                            <ul className="sc-chips" aria-label={t.stay.amenities}>
                              {shown.map((label) => <li key={label}>{label}</li>)}
                              {amenities.length > shown.length && <li className="sc-chip-more">{t.stay.moreAmenities(amenities.length - shown.length)}</li>}
                            </ul>
                          )}
                        </div>
                        <div className="sc-unit-price">
                          <div>
                            <b style={{ fontFamily: headingFont }}>₪{unit.price}</b>
                            <small> / {t.stay.perNight}</small>
                            {hasWeekendRate(unit) && <small className="sc-unit-weekend">₪{unit.weekend_price} / {t.stay.weekendRate}</small>}
                          </div>
                          <button type="button" className="sc-unit-act" onClick={() => onUnitAction(unit)} aria-pressed={isSel}>
                            <span className="sc-only-desk">{isSel ? <>{t.showcase.selected}<LineIcon name="check" size={14} strokeWidth={2.2} /></> : t.showcase.select}</span>
                            <span className="sc-only-mob" style={{ fontFamily: headingFont }}>{t.stay.check}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {showGallerySection && (
              <section className="sc-sec" id="photos">
                <SectionTitle title={t.gallery.title} href={pageLinks.section("gallery")} headingFont={headingFont} />
                {groupedView
                  ? <SectionGalleryGrouped groups={photoGroups} borderRadius={8} initialCount={4} desktopInitialCount={6} focal={business.image_focal ?? undefined} altLabel={displayName} headingColor={accent} mutedColor={D.muted} headingFont={headingFont} ui={{ btnBorder: "rgba(255,255,255,0.18)", btnBorderHover: accent, btnText: "rgba(255,255,255,0.72)", btnTextHover: "#fff" }} labels={{ more: t.gallery.showMore, less: t.gallery.showLess }} />
                  : <SectionGallery photos={galleryPhotos} borderRadius={8} initialCount={4} desktopInitialCount={6} focal={business.image_focal ?? undefined} altLabel={displayName} ui={{ btnBorder: "rgba(255,255,255,0.18)", btnBorderHover: accent, btnText: "rgba(255,255,255,0.72)", btnTextHover: "#fff" }} />}
              </section>
            )}

            {showReviews && (
              <section className="sc-sec" id="reviews">
                <SectionTitle title={t.reviews.titleGuests} href={pageLinks.section("reviews")} headingFont={headingFont} />
                <SectionReviews
                  reviews={business.google_reviews ?? []}
                  accentColor={accent}
                  darkColor={D.text}
                  bgColor={D.surface}
                  borderColor={D.border}
                  reviewLink={business.google_review_link}
                  leaveReviewLabel={t.reviews.leaveReview}
                  leaveReviewHint={t.reviews.leaveReviewHintGuests}
                  showMoreLabel={t.reviews.showMore}
                  showLessLabel={t.reviews.showLess}
                />
              </section>
            )}

            {showLocation && (
              <section className="sc-sec" id="location">
                <SectionTitle title={t.location.title} href={pageLinks.section("location")} headingFont={headingFont} />
                <div className="sc-card">
                  <p className="sc-text">
                    {link && cut >= 0 ? (
                      <>
                        {home.location.slice(0, cut)} {link.lead}{" "}
                        <Link href={langPath(business.slug!, lang, link.page)}>{link.label}</Link> {link.arrow}
                        {/* .sc-text keeps newlines: the rest starts on its own line. */}
                        {"\n"}
                        {home.location.slice(cut).trimStart()}
                      </>
                    ) : home.location}
                  </p>
                  <SectionLocation address={business.address!} darkColor={D.text} accentColor={accent} directionsLabel={t.location.directions} googleMapsUrl={business.google_maps_url} wazeUrl={business.waze_url} />
                </div>
              </section>
            )}

            {/* Every answer stays visible: the FAQPage markup must match what a visitor can read without clicking. */}
            {showFaq && (
              <section className="sc-sec" id="faq">
                <SectionTitle title={t.faq.title} href={null} headingFont={headingFont} />
                <div className="sc-faq">
                  {home.faq.map((f) => (
                    <div key={f.q} className="sc-card">
                      <h3>{f.q}</h3>
                      <p>
                        {f.a}
                        {f.link && business.slug && (
                          <>
                            {" "}{f.link.lead}{" "}
                            <Link href={langPath(business.slug, lang, f.link.page)}>{f.link.label}</Link> {f.link.arrow}
                          </>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {showAbout && (
              <section className="sc-sec" id="host">
                <SectionTitle title={t.showcase.hostTitle} href={pageLinks.section("about")} headingFont={headingFont} />
                <div className="sc-host">
                  <div className="sc-host-logo">
                    <Image src={showcase.logo.full} alt={displayName} width={1000} height={520} sizes="240px" />
                  </div>
                  <p className="sc-text">{home.about}</p>
                </div>
              </section>
            )}
          </main>

          {/* Desktop booking box */}
          <aside className="sc-box" id="booking" aria-label={ctaLabel}>
            {minPrice !== null && (
              <div className="sc-box-from">
                {t.showcase.from} <b style={{ fontFamily: headingFont }}>₪{minPrice}</b> / {t.stay.perNight}
              </div>
            )}
            {showStats && (
              <div className="sc-box-rate"><span className="sc-stars"><StarIcon size={13} color="currentColor" /></span>{socialProofText}</div>
            )}
            {cta.mode === "native" && services.length > 0 && (
              <div className="sc-fields">
                <label className="sc-f">
                  <small>{t.showcase.apartment}</small>
                  <select value={selectedId ?? ""} onChange={(e) => setSelectedId(e.target.value || null)}>
                    <option value="">{t.stay.pickUnit}</option>
                    {services.map((s) => <option key={s.id} value={s.id}>{unitName(s)} · ₪{s.price}</option>)}
                  </select>
                  <span className="sc-f-chev"><LineIcon name="chevron" size={16} /></span>
                </label>
                <button type="button" className="sc-f sc-dates" onClick={() => openBooking(selected)} aria-label={`${t.showcase.dates}: ${ctaLabel}`}>
                  <span><small>{t.stay.checkIn}</small>{t.showcase.addDate}</span>
                  <span><small>{t.stay.checkOut}</small>{t.showcase.addDate}</span>
                </button>
              </div>
            )}
            <button type="button" className="sc-cta" style={{ fontFamily: headingFont }} onClick={() => openBooking(selected)}>{ctaLabel}</button>
            {cta.mode === "native" && <p className="sc-note">{t.stay.notice}</p>}
            {waNumber && (
              <>
                <hr />
                <a className="sc-wa" href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer">
                  <span className="sc-wa-ic"><WaIcon size={19} color="#fff" /></span>
                  <span>{t.showcase.waLead} <u>{t.showcase.waCta}</u></span>
                </a>
              </>
            )}
          </aside>
        </div>

        <div className="sc-wrap sc-footer">
          <ThemeFooter
            business={business}
            accent={accent}
            colors={D}
            socialShape="square"
            socialBg={accent}
            iconColor={D.bg}
            footerLabel={t.footer.poweredBy}
            brandLabel={t.footer.brand}
            privacyLabel={t.footer.privacy}
            termsLabel={t.footer.terms}
            lang={lang}
            topBorder
            footerLabelStyle={{ fontFamily: headingFont, letterSpacing: "0.08em", textTransform: "uppercase" }}
          />
        </div>

        {/* Phone and tablet booking bar: price, WhatsApp and the one booking button */}
        <div className="sc-bar" id="booking-bar">
          {minPrice !== null && (
            <div className="sc-bar-price">
              <span>{t.showcase.from} <b style={{ fontFamily: headingFont }}>₪{minPrice}</b></span>
              <span className="sc-bar-sub">
                / {t.stay.perNight}
                {showStats && business.stat_rating ? <> · <span className="sc-stars"><StarIcon size={11} color="currentColor" /></span> {business.stat_rating}</> : null}
              </span>
            </div>
          )}
          {waNumber && (
            <a className="sc-bar-wa" href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <WaIcon size={22} color="#fff" />
            </a>
          )}
          <button type="button" className="sc-bar-cta" style={{ fontFamily: headingFont }} onClick={() => openBooking(null)}>{ctaLabel}</button>
        </div>

        {lightbox !== null && (
          <Lightbox photos={slides} index={lightbox} onIndexChange={setLightbox} onClose={() => setLightbox(null)} altLabel={displayName} />
        )}

        {cta.mode === "native" && overlayOpen && services.length > 0 && (
          <StayOverlay
            business={business}
            units={services}
            unit={overlayUnit}
            onClose={closeOverlay}
            accentColor={accent}
            darkColor={D.text}
            bgColor={D.surface}
            lang={lang}
          />
        )}
      </div>
    </PhotoAltProvider>
  );
}

const CSS = `
.sc-root { --sc-bg: ${D.bg}; --sc-surface: ${D.surface}; --sc-raised: ${D.raised}; --sc-text: ${D.text}; --sc-muted: ${D.muted}; --sc-border: ${D.border};
  background: var(--sc-bg); color: var(--sc-text); min-height: 100svh; position: relative; overflow-x: clip; }
.sc-root a { color: inherit; }
.sc-grain { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; opacity: 0.045; }
.sc-wrap { max-width: 1120px; margin: 0 auto; padding: 0 18px; position: relative; z-index: 1; }
.sc-root section, .sc-root #top { scroll-margin-top: 76px; }

/* Header */
.sc-header { position: sticky; top: 0; z-index: 90; height: 58px; display: flex; align-items: center; gap: 14px; padding: 0 16px;
  background: rgba(13,13,13,0.94); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-bottom: 1px solid color-mix(in srgb, var(--sc-accent) 18%, transparent); }
.sc-brand { display: flex; align-items: center; gap: 10px; min-width: 0; text-decoration: none; flex: 1; }
.sc-badge { width: 36px; height: 36px; border-radius: 9px; background: #FBF6EA; display: grid; place-items: center; padding: 4px; flex-shrink: 0; }
.sc-badge img { width: 100%; height: 100%; object-fit: contain; }
.sc-name { font-weight: 600; font-size: 15px; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-name-full, .sc-nav { display: none; }
.sc-nav a { font-size: 14px; color: #c9c9c9; text-decoration: none; white-space: nowrap; transition: color .2s; }
.sc-nav a:hover { color: var(--sc-accent); }

/* Title */
.sc-top { display: flex; flex-direction: column; position: relative; z-index: 1; }
/* width: auto side margins in a flex column would shrink the block to its content. */
.sc-title { order: 1; padding-top: 18px; width: 100%; }
.sc-brandname { margin: 0 0 6px; font-weight: 700; font-size: 30px; line-height: 1.02; letter-spacing: 0.03em; text-transform: uppercase; color: #fff; }
.sc-h1 { margin: 0 0 12px; font-weight: 400; font-size: 14px; line-height: 1.45; letter-spacing: 0.1em; text-transform: uppercase; color: var(--sc-accent); }
.sc-meta { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #cfcfcf; }
.sc-meta-item { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; }
.sc-stars { display: inline-flex; gap: 2px; color: var(--sc-accent); }
.sc-ic { color: var(--sc-accent); display: inline-flex; }

/* Photos: swipe row on phones */
.sc-gallery { order: 0; position: relative; }
.sc-track { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; height: min(75vw, 440px); background: var(--sc-surface); }
.sc-track::-webkit-scrollbar { display: none; }
.sc-slide { flex: 0 0 100%; scroll-snap-align: start; padding: 0; border: 0; background: none; cursor: zoom-in; display: block; height: 100%; }
.sc-slide img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sc-count { position: absolute; bottom: 12px; inset-inline-end: 12px; background: rgba(0,0,0,0.62); color: #fff; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; pointer-events: none; direction: ltr; }
.sc-all { display: none; }

/* Content */
.sc-cols { padding-top: 22px; padding-bottom: 120px; }
.sc-lead { margin: 0 0 22px; font-size: 15px; line-height: 1.75; color: #d6d6d6; }
.sc-facts { list-style: none; margin: 0 -18px; padding: 0 18px 4px; display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
.sc-facts::-webkit-scrollbar { display: none; }
.sc-facts li { flex-shrink: 0; display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: #ddd; background: var(--sc-raised); border-radius: 999px; padding: 7px 13px 7px 9px; white-space: nowrap; }
.sc-fact-ic { color: var(--sc-accent); display: inline-flex; }
.sc-sec { margin-top: 42px; }
.sc-h2 { display: flex; align-items: center; gap: 12px; margin: 0 0 18px; font-weight: 700; font-size: 21px; letter-spacing: 0.07em; text-transform: uppercase; color: var(--sc-text); }
.sc-h2::before { content: ""; width: 3px; height: 19px; border-radius: 2px; background: var(--sc-accent); flex-shrink: 0; }
.sc-card { background: var(--sc-surface); border: 1px solid var(--sc-border); border-radius: 12px; padding: 18px; }
.sc-text { margin: 0 0 16px; font-size: 15px; line-height: 1.8; color: #cfcfcf; white-space: pre-line; }
.sc-host .sc-text { margin: 0; }
.sc-root .sc-text a, .sc-root .sc-faq a { color: var(--sc-accent); text-decoration: underline; text-underline-offset: 3px; }

/* Units */
.sc-units { display: flex; flex-direction: column; gap: 14px; }
.sc-unit { display: flex; flex-direction: column; background: var(--sc-surface); border: 1px solid var(--sc-border); border-radius: 14px; overflow: hidden; transition: border-color .2s, box-shadow .2s; }
.sc-unit.is-sel { border-color: var(--sc-accent); box-shadow: inset 0 0 0 1px var(--sc-accent); }
.sc-unit-ph { position: relative; display: block; width: 100%; aspect-ratio: 16 / 10; padding: 0; border: 0; background: var(--sc-raised); cursor: pointer; overflow: hidden; }
.sc-unit-count { position: absolute; bottom: 10px; inset-inline-end: 10px; background: rgba(0,0,0,0.6); color: #fff; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; }
.sc-unit-body { padding: 14px 16px 0; min-width: 0; }
.sc-unit-name { margin: 0 0 4px; font-size: 17px; font-weight: 700; }
.sc-unit-desc { margin: 0 0 4px; font-size: 13px; line-height: 1.5; color: var(--sc-muted); }
.sc-unit-sub { margin: 0 0 10px; font-size: 12px; color: var(--sc-muted); }
.sc-chips { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.sc-chips li { font-size: 11px; border: 1px solid #333; border-radius: 999px; padding: 3px 9px; color: #ccc; white-space: nowrap; }
.sc-chips .sc-chip-more { border: 0; color: var(--sc-muted); padding: 3px 2px; }
.sc-unit-price { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 14px 16px 16px; }
.sc-unit-price b { font-size: 22px; font-weight: 700; color: var(--sc-accent); }
.sc-unit-price small { font-size: 12px; color: var(--sc-muted); }
.sc-unit-weekend { display: block; margin-top: 2px; }
.sc-only-desk { display: none; }
.sc-only-mob { display: inline-block; color: var(--sc-accent); font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; text-decoration: underline; text-underline-offset: 4px; padding: 8px 0; }
.sc-unit-act { background: none; border: 0; padding: 0; font: inherit; cursor: pointer; white-space: nowrap; }

/* FAQ + host */
.sc-faq { display: grid; gap: 10px; }
.sc-faq h3 { margin: 0 0 6px; font-size: 15px; font-weight: 600; color: var(--sc-text); }
.sc-faq p { margin: 0; font-size: 14px; line-height: 1.7; color: var(--sc-muted); }
.sc-host { display: grid; gap: 18px; background: var(--sc-surface); border: 1px solid var(--sc-border); border-radius: 12px; padding: 16px; }
.sc-host-logo { background: #FBF6EA; border-radius: 10px; padding: 18px 28px; display: grid; place-items: center; }
.sc-host-logo img { width: 100%; max-width: 240px; height: auto; display: block; }

/* Booking box (desktop) */
.sc-box { display: none; }
.sc-box-from { font-size: 14px; color: var(--sc-muted); }
.sc-box-from b { font-size: 30px; font-weight: 700; color: var(--sc-text); margin: 0 4px; }
.sc-box-rate { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #ccc; margin: 6px 0 18px; }
.sc-fields { border: 1px solid #3a3a3a; border-radius: 10px; overflow: hidden; }
.sc-f { position: relative; display: block; width: 100%; padding: 10px 14px; border: 0; background: none; color: var(--sc-text); font: inherit; text-align: start; }
.sc-f + .sc-f { border-top: 1px solid #3a3a3a; }
.sc-f small { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #aaa; margin-bottom: 2px; }
.sc-f select { appearance: none; -webkit-appearance: none; width: 100%; background: none; border: 0; color: var(--sc-text); font: inherit; font-size: 14px; padding: 0; padding-inline-end: 22px; cursor: pointer; outline: none; }
.sc-f select option { background: #181818; color: #F0F0F0; }
.sc-f-chev { position: absolute; inset-inline-end: 12px; bottom: 11px; color: #aaa; pointer-events: none; }
.sc-dates { display: grid; grid-template-columns: 1fr 1fr; padding: 0; cursor: pointer; }
.sc-dates > span { padding: 10px 14px; font-size: 14px; color: #ddd; }
.sc-dates > span + span { border-inline-start: 1px solid #3a3a3a; }
.sc-dates:hover > span { background: rgba(255,255,255,0.03); }
.sc-cta { display: block; width: 100%; height: 52px; margin-top: 14px; border: 0; border-radius: 10px; background: var(--sc-accent); color: var(--sc-bg); font-size: 15px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; transition: filter .2s, transform .15s; }
.sc-cta:hover { filter: brightness(1.06); transform: translateY(-1px); }
.sc-note { margin: 10px 0 0; font-size: 12px; line-height: 1.5; text-align: center; color: var(--sc-muted); }
.sc-box hr { border: 0; border-top: 1px solid var(--sc-border); margin: 18px 0; }
.sc-wa { display: flex; align-items: center; gap: 10px; font-size: 14px; color: #ddd; text-decoration: none; }
.sc-wa u { text-underline-offset: 3px; }
.sc-wa:hover u { color: var(--sc-accent); }
.sc-wa-ic { width: 36px; height: 36px; border-radius: 50%; background: #25D366; display: grid; place-items: center; flex-shrink: 0; }

/* Booking bar (phones and tablets) */
.sc-bar { position: fixed; inset-inline: 0; bottom: var(--cookie-banner-h, 0px); z-index: 80; display: flex; align-items: center; gap: 10px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px)); background: rgba(20,20,20,0.97); border-top: 1px solid #2e2e2e; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
.sc-bar-price { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: 12px; color: #bbb; line-height: 1.35; white-space: nowrap; }
.sc-bar-price b { font-size: 19px; font-weight: 700; color: var(--sc-text); }
.sc-bar-sub { display: inline-flex; align-items: center; gap: 4px; }
.sc-bar-wa { width: 46px; height: 46px; border-radius: 50%; background: #25D366; display: grid; place-items: center; flex-shrink: 0; }
.sc-bar-cta { height: 46px; padding: 0 16px; border: 0; border-radius: 10px; background: var(--sc-accent); color: var(--sc-bg); font-size: 13px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; white-space: nowrap; cursor: pointer; flex-shrink: 0; }

.sc-footer { padding-bottom: 96px; }

/* Hebrew has no capitals; wide tracking only pulls the letters apart. */
.sc-root[dir="rtl"] :is(.sc-h1, .sc-h2, .sc-cta, .sc-bar-cta, .sc-only-mob, .sc-f small) { letter-spacing: normal; }

@media (min-width: 640px) {
  .sc-unit { display: grid; grid-template-columns: 220px 1fr auto; align-items: center; gap: 0 20px; padding: 14px; }
  .sc-unit-ph { height: 150px; aspect-ratio: auto; border-radius: 8px; }
  .sc-unit-body { padding: 0; }
  .sc-unit-price { flex-direction: column; align-items: flex-end; justify-content: center; padding: 0 6px 0 0; text-align: end; }
  .sc-faq { grid-template-columns: 1fr 1fr; }
  .sc-host { grid-template-columns: 220px 1fr; align-items: center; padding: 18px; }
}

@media (min-width: 768px) {
  .sc-wrap { padding: 0 40px; }
  .sc-header { height: 64px; padding: 0 40px; gap: 28px; }
  .sc-badge { width: 40px; height: 40px; border-radius: 10px; padding: 5px; }
  .sc-name { font-size: 17px; }
  .sc-name-full { display: inline; }
  .sc-name-short { display: none; }
  .sc-title { order: 0; padding-top: 34px; padding-bottom: 20px; }
  .sc-brandname { font-size: 44px; }
  .sc-meta { flex-direction: row; flex-wrap: wrap; gap: 8px 22px; font-size: 14px; }
  .sc-gallery { order: 1; max-width: 1120px; width: 100%; margin: 0 auto; padding: 0 40px; }
  .sc-track { display: grid; grid-template-columns: 2fr 1fr 1fr; grid-template-rows: 200px 200px; gap: 8px; height: auto; overflow: hidden; border-radius: 14px; background: none; }
  .sc-slide:first-child { grid-row: span 2; }
  .sc-slide:nth-child(n+6) { display: none; }
  .sc-slide img { transition: filter .2s; }
  .sc-slide:hover img { filter: brightness(0.9); }
  .sc-track-few { grid-template-columns: 1fr; grid-template-rows: 420px; }
  .sc-track-few .sc-slide:first-child { grid-row: auto; }
  .sc-track-few .sc-slide:nth-child(n+2) { display: none; }
  .sc-count { display: none; }
  .sc-all { position: absolute; bottom: 16px; inset-inline-end: 56px; display: inline-flex; align-items: center; gap: 8px; background: #fff; color: #111; border: 0; border-radius: 8px; padding: 9px 16px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
  .sc-cols { padding-top: 36px; }
  .sc-lead { font-size: 16px; }
  .sc-facts { margin: 0; padding: 20px 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 12px; overflow: visible; border-top: 1px solid var(--sc-border); border-bottom: 1px solid var(--sc-border); }
  .sc-facts li { background: none; padding: 0; white-space: normal; font-size: 14px; gap: 10px; }
  .sc-fact-ic { width: 34px; height: 34px; border-radius: 8px; background: var(--sc-raised); display: grid; place-items: center; flex-shrink: 0; }
  .sc-sec { margin-top: 48px; }
  .sc-h2 { font-size: 22px; }
}

@media (min-width: 1024px) {
  .sc-nav { display: flex; gap: 26px; margin-inline-start: auto; }
  .sc-brand { flex: 0 1 auto; }
  .sc-track { grid-template-rows: 220px 220px; }
  .sc-cols { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 56px; align-items: start; padding-bottom: 40px; }
  .sc-box { display: block; position: sticky; top: 88px; background: var(--sc-surface); border: 1px solid #2c2c2c; border-radius: 16px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
  .sc-bar { display: none; }
  .sc-footer { padding-bottom: 24px; }
  .sc-only-desk { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; color: var(--sc-accent); text-decoration: underline; text-underline-offset: 3px; }
  .sc-only-mob { display: none; }
}
`;
