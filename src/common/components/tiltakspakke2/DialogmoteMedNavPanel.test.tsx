import { describe, expect, it } from "vitest";
import type { Motebehov } from "@/types/shared/motebehov";
import { getDialogmoteMedNavSkjemaType } from "./DialogmoteMedNavPanel";

describe("getDialogmoteMedNavSkjemaType", () => {
  it("offers the request form only when the user has not already answered", () => {
    const requestAvailable: Motebehov = {
      skjemaType: "MELD_BEHOV",
      svar: null,
    };
    const alreadyAnswered: Motebehov = {
      skjemaType: "MELD_BEHOV",
      svar: {
        opprettetDato: "2026-10-06",
        virksomhetsnummer: "123456789",
        harMotebehov: true,
        formSnapshot: null,
      },
    };

    expect(getDialogmoteMedNavSkjemaType(requestAvailable)).toBe("MELD_BEHOV");
    expect(getDialogmoteMedNavSkjemaType(alreadyAnswered)).toBeUndefined();
  });
});
