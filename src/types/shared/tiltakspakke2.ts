export const TILTAKSPAKKE_2_GRUPPER = [
  "tiltak",
  "kontroll",
  "utenfor_scope",
  "ukjent",
] as const;

/**
 * Flaggskipet assignment for tiltakspakke 2. Without the package in the
 * response there is no group; a failed lookup is "ukjent".
 */
export type Tiltakspakke2Gruppe = (typeof TILTAKSPAKKE_2_GRUPPER)[number];
