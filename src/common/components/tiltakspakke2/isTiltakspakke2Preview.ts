import { isTiltakspakke2UiPreviewEnabled } from "@/common/publicEnv";
import type { DialogmoteData } from "@/types/shared/dialogmote";

export const isTiltakspakke2Preview = (data?: DialogmoteData): boolean =>
  isTiltakspakke2UiPreviewEnabled() && data?.tiltakspakke2Gruppe === "tiltak";
