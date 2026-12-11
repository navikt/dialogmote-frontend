import type { Motebehov, MotebehovSkjemaType } from "@/types/shared/motebehov";

export const getDialogmoteMedNavSkjemaType = (
  motebehov?: Motebehov,
): MotebehovSkjemaType | undefined =>
  motebehov?.skjemaType === "MELD_BEHOV" && !motebehov.svar
    ? motebehov.skjemaType
    : undefined;
