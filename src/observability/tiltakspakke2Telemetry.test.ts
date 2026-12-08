import { beforeEach, describe, expect, it, vi } from "vitest";

const { isInitialized, pushEvent } = vi.hoisted(() => ({
  isInitialized: vi.fn(() => true),
  pushEvent: vi.fn(),
}));

vi.mock("@nais/apm", () => ({ isInitialized, pushEvent }));

import {
  type Tiltakspakke2Event,
  trackTiltakspakke2,
} from "./tiltakspakke2Telemetry";

const contract = {
  schema_version: "1",
  tiltakspakke: "DIALOGMOTE_TILTAKSPAKKE_2",
};

describe("trackTiltakspakke2", () => {
  beforeEach(() => {
    isInitialized.mockReset().mockReturnValue(true);
    pushEvent.mockReset();
  });

  it.each<[string, Tiltakspakke2Event, Record<string, string>]>([
    [
      "a page view with the assigned group and the variant shown",
      {
        hendelse: "vist",
        flate: "oversikt_sykmeldt",
        gruppe: "kontroll",
        variant: "standard",
      },
      {
        hendelse: "vist",
        flate: "oversikt_sykmeldt",
        gruppe: "kontroll",
        variant: "standard",
      },
    ],
    [
      "content use as treatment-group use, since only that variant has the content",
      {
        hendelse: "aapnet",
        flate: "oversikt_arbeidsgiver",
        element: "unntak",
      },
      {
        hendelse: "aapnet",
        flate: "oversikt_arbeidsgiver",
        element: "unntak",
        gruppe: "tiltak",
        variant: "tiltak",
      },
    ],
  ])("reports %s", (_name, event, attributes) => {
    trackTiltakspakke2(event);

    expect(pushEvent).toHaveBeenCalledWith(
      "aid_dialogmote",
      { ...contract, ...attributes },
      "aid",
    );
  });

  it("drops a group outside the contract, for example from a stale API response", () => {
    trackTiltakspakke2({
      hendelse: "vist",
      flate: "oversikt_sykmeldt",
      gruppe: "TILTAKSGRUPPE",
      variant: "standard",
    } as unknown as Tiltakspakke2Event);

    expect(pushEvent).not.toHaveBeenCalled();
  });

  it("does not buffer events when browser telemetry is off", () => {
    isInitialized.mockReturnValue(false);

    trackTiltakspakke2({
      hendelse: "lenke",
      flate: "meld_behov_arbeidsgiver",
      element: "kontakt_nav",
    });

    expect(pushEvent).not.toHaveBeenCalled();
  });

  it("never breaks the page when telemetry fails", () => {
    pushEvent.mockImplementation(() => {
      throw new Error("transport failed");
    });

    expect(() =>
      trackTiltakspakke2({
        hendelse: "sendt",
        flate: "meld_behov_arbeidsgiver",
        gruppe: "tiltak",
        variant: "tiltak",
      }),
    ).not.toThrow();
  });
});
