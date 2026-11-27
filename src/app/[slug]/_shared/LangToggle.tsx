"use client";
import type { Lang } from "../translations";

interface Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** "bordered" = Dark theme's glass pill (light bg + border) */
  variant?: "bordered";
  /** inline = render as a static flex child (for embedding in a sticky header)
   *  instead of fixed top-right. Used by themes that have their own header. */
  inline?: boolean;
  /**
   * Each language's own URL, for a business that has them (lib/brand-copy).
   * The toggle then loads that URL instead of switching in place. A plain <a>,
   * not <Link>: <html lang/dir> is set by the root layout, which a client-side
   * navigation never re-renders.
   */
  hrefs?: Record<Lang, string> | null;
  /** Small round flag before each label. Off by default so existing pages are unchanged. */
  flags?: boolean;
}

// Round flags, drawn inline: emoji flags do not render on Windows.
function FlagUk() {
  return (
    <svg width={14} height={14} viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ borderRadius: "50%", flexShrink: 0, boxShadow: "0 0 0 1px rgba(255,255,255,0.28)" }}>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0 0 60 30M60 0 0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0 60 30M60 0 0 30" stroke="#C8102E" strokeWidth="2.4" />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}
function FlagIl() {
  return (
    <svg width={14} height={14} viewBox="0 0 220 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ borderRadius: "50%", flexShrink: 0, boxShadow: "0 0 0 1px rgba(255,255,255,0.28)" }}>
      <rect width="220" height="160" fill="#fff" />
      <rect y="15" width="220" height="25" fill="#0038b8" />
      <rect y="120" width="220" height="25" fill="#0038b8" />
      <path d="M110 48 138 96H82zM110 112 82 64h56z" fill="none" stroke="#0038b8" strokeWidth="6" />
    </svg>
  );
}

export function LangToggle({ lang, setLang, variant, inline, hrefs, flags }: Props) {
  const bg     = variant === "bordered" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.48)";
  const border = variant === "bordered" ? "1px solid rgba(255,255,255,0.12)" : undefined;
  const position = inline
    ? { flexShrink: 0 as const }
    : { position: "fixed" as const, top: 16, right: 16, zIndex: 200 };
  return (
    <div style={{ background: bg, backdropFilter: "blur(8px)", borderRadius: 9999, padding: "4px", display: "flex", ...(border ? { border } : {}), ...position }}>
      {(["en", "he"] as Lang[]).map(l => {
        const style = {
          background: lang === l ? "rgba(255,255,255,0.22)" : "none", border: "none", borderRadius: 9999, padding: "3px 11px", cursor: "pointer", fontSize: 12, fontWeight: lang === l ? 700 : 400, color: "#fff", fontFamily: "inherit", transition: "background 0.2s", textDecoration: "none",
          ...(flags ? { display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px" } : {}),
        };
        const text = l === "en" ? "EN" : "עב";
        const label = flags ? <>{l === "en" ? <FlagUk /> : <FlagIl />}{text}</> : text;
        return hrefs ? (
          <a key={l} href={hrefs[l]} hrefLang={l} lang={l} aria-current={lang === l ? "page" : undefined} style={style}>
            {label}
          </a>
        ) : (
          <button
            key={l}
            onClick={() => setLang(l)}
            style={style}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
