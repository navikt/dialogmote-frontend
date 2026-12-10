import type { DialogmoteData } from "@/types/shared/dialogmote";

/** The group is only sent while Tiltakspakke 2 is on. */
export const isInTiltaksgruppe = (data?: DialogmoteData): boolean =>
  data?.tiltakspakke2Gruppe === "tiltak";
