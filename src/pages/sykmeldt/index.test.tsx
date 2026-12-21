import { waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import mockRouter from "next-router-mock";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createInnkallelseBrev } from "@/mocks/data/factories/brev";
import { createDialogmoteSM } from "@/mocks/data/factories/dialogmote";
import { testServer } from "@/mocks/testServer";
import Home from "@/pages/sykmeldt/index.page";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import type { Tiltakspakke2Gruppe } from "@/types/shared/tiltakspakke2";
import { render, screen } from "../../test/testUtils";

const apm = vi.hoisted(() => ({
  isInitialized: vi.fn(() => true),
  pushEvent: vi.fn(),
}));

vi.mock("@nais/apm", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nais/apm")>()),
  ...apm,
}));

const veilederInfoLink = { name: "lese mer om dialogmøter her." };

describe("landing page sykmeldt with tiltakspakke 2", () => {
  beforeEach(() => {
    mockRouter.setCurrentUrl("/sykmeldt");
  });

  const mockDialogmoteData = (
    tiltakspakke2Gruppe: Tiltakspakke2Gruppe,
    data?: Partial<DialogmoteData>,
  ) =>
    testServer.use(
      http.get("*/api/sykmeldt", () =>
        HttpResponse.json(createDialogmoteSM({ tiltakspakke2Gruppe, ...data })),
      ),
    );

  const videoHeading = { name: "En film om dialogmøter" };

  const isBefore = (first: HTMLElement, second: HTMLElement) =>
    !!(
      first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING
    );

  it("replaces the general guidance with the new panels for the tiltaksgruppe", async () => {
    mockDialogmoteData("tiltak");

    render(<Home />);

    expect(
      await screen.findByRole("heading", { name: "Dialogmøte 1" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", veilederInfoLink),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", videoHeading)).not.toBeInTheDocument();
  });

  it("shows the meeting status above the new panels for the tiltaksgruppe", async () => {
    mockDialogmoteData("tiltak", {
      moteinnkalling: createInnkallelseBrev(),
      referater: [
        {
          uuid: "referat_uuid",
          createdAt: "2019-10-08",
          tid: "2019-10-08",
          lestDato: null,
          document: [],
        },
      ],
    });

    render(<Home />);

    const innkalling = await screen.findByRole("heading", {
      name: "Du er innkalt til dialogmøte",
    });
    const referat = screen.getByRole("heading", {
      name: "Referat fra dialogmøte",
    });
    const dialogmote1 = screen.getByRole("heading", { name: "Dialogmøte 1" });

    expect(isBefore(innkalling, referat)).toBe(true);
    expect(isBefore(referat, dialogmote1)).toBe(true);
  });

  it("keeps the current page for the control group", async () => {
    mockDialogmoteData("kontroll");

    render(<Home />);

    expect(
      await screen.findByRole("link", veilederInfoLink),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", videoHeading)).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Dialogmøte 1" }),
    ).not.toBeInTheDocument();
  });

  it("measures the control group's view as the comparison baseline", async () => {
    apm.pushEvent.mockClear();
    mockDialogmoteData("kontroll");

    render(<Home />);

    await waitFor(() =>
      expect(apm.pushEvent).toHaveBeenCalledWith(
        "aid_dialogmote",
        expect.objectContaining({
          hendelse: "vist",
          flate: "oversikt_sykmeldt",
          gruppe: "kontroll",
          variant: "standard",
        }),
        "aid",
      ),
    );
  });
});
