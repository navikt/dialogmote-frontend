/** Same cookie as the oppfølgingsplan demo, so one choice applies to both apps. */
export const DEMO_TILTAKSPAKKE_VARIANT_COOKIE = "demo-tiltakspakke-variant";

export const DEMO_TILTAKSPAKKE_VARIANTS = [
  { value: "standard", label: "Standard" },
  { value: "tiltakspakke-2", label: "Tiltakspakke 2" },
] as const;

export type DemoTiltakspakkeVariant =
  (typeof DEMO_TILTAKSPAKKE_VARIANTS)[number]["value"];
