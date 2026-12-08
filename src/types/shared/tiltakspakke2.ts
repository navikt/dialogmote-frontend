export const TILTAKSPAKKE_2_GRUPPER = [
  "tiltak",
  "kontroll",
  "utenfor_scope",
  "ukjent",
] as const;

/** Flaggskipet assignment for tiltakspakke 2, before the UI feature switch. */
export type Tiltakspakke2Gruppe = (typeof TILTAKSPAKKE_2_GRUPPER)[number];
