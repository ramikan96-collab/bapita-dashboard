import type { ReactNode } from "react";
import type { ShowcaseIcon } from "@/lib/brand-copy";

/**
 * Thin line icons for the showcase layout, drawn in one style (24px grid,
 * 1.6 stroke, round joins) so they read as one set instead of mixed emojis.
 * Colour comes from `currentColor`.
 */
export type LineIconName = ShowcaseIcon | "pin" | "users" | "grid" | "chevron" | "check";

const PATHS: Record<LineIconName, ReactNode> = {
  parking: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <path d="M10 16.5v-9h3.1a2.7 2.7 0 0 1 0 5.4H10" />
    </>
  ),
  wifi: (
    <>
      <path d="M2.8 9.2a13.5 13.5 0 0 1 18.4 0" />
      <path d="M5.8 12.6a9 9 0 0 1 12.4 0" />
      <path d="M8.9 15.9a4.6 4.6 0 0 1 6.2 0" />
      <circle cx="12" cy="19.2" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  pets: (
    <>
      <ellipse cx="6.4" cy="10.6" rx="1.7" ry="2.2" />
      <ellipse cx="9.8" cy="6.6" rx="1.7" ry="2.3" />
      <ellipse cx="14.2" cy="6.6" rx="1.7" ry="2.3" />
      <ellipse cx="17.6" cy="10.6" rx="1.7" ry="2.2" />
      <path d="M12 12.6c-2.6 0-5 3.1-5 5.1 0 1.6 1.4 2.3 2.8 2.3.9 0 1.4-.4 2.2-.4s1.3.4 2.2.4c1.4 0 2.8-.7 2.8-2.3 0-2-2.4-5.1-5-5.1z" />
    </>
  ),
  washer: (
    <>
      <rect x="4" y="2.8" width="16" height="18.4" rx="3" />
      <path d="M4 7.2h16" />
      <circle cx="12" cy="14" r="4.3" />
      <path d="M9.6 14.4c.8-.7 1.6-.7 2.4 0s1.6.7 2.4 0" />
      <circle cx="7.2" cy="5" r=".5" fill="currentColor" />
      <circle cx="9.4" cy="5" r=".5" fill="currentColor" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 7.2V12l3.2 2" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="8.2" r="4.4" />
      <path d="M11.2 11.4 20 20.2" />
      <path d="M16.4 16.6l2.1-2.1" />
      <path d="M18.4 18.6l1.6-1.6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21.2s-6.6-5.7-6.6-11.1a6.6 6.6 0 0 1 13.2 0c0 5.4-6.6 11.1-6.6 11.1z" />
      <circle cx="12" cy="10.1" r="2.4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.2" r="3.3" />
      <path d="M3.4 19.4c.6-3.3 2.8-5.2 5.6-5.2s5 1.9 5.6 5.2" />
      <circle cx="16.6" cy="9" r="2.6" />
      <path d="M15.8 14.3c2.6.1 4.3 1.8 4.9 5" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
    </>
  ),
  chevron: <path d="M6.5 9.5 12 15l5.5-5.5" />,
  check: <path d="M5 12.5 10 17.5 19 7" />,
};

export function LineIcon({ name, size = 18, strokeWidth = 1.6 }: { name: LineIconName; size?: number; strokeWidth?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0, display: "block" }}
    >
      {PATHS[name]}
    </svg>
  );
}
