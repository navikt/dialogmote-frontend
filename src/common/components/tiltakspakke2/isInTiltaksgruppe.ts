import type { DialogmoteData } from "@/types/shared/dialogmote";

/** Only the treatment group gets the new content; no group means the standard content. */
export const isInTiltaksgruppe = (data?: DialogmoteData): boolean =>
  data?.tiltakspakke2Gruppe === "tiltak";
