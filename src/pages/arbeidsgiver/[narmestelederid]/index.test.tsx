import { HttpResponse, http } from "msw";
import mockRouter from "next-router-mock";
import { beforeEach, describe, expect, it } from "vitest";
import { createInnkallelseBrev } from "@/mocks/data/factories/brev";
import { createDialogmoteAG } from "@/mocks/data/factories/dialogmote";
import { testServer } from "@/mocks/testServer";
import Home from "@/pages/arbeidsgiver/[narmestelederid]/index.page";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import type { Tiltakspakke2Gruppe } from "@/types/shared/tiltakspakke2";
import { render, screen } from "../../../test/testUtils";

const videoHeading = { name: "En film om dialogmøter" };

const isBefore = (first: HTMLElement, second: HTMLElement) =>
  !!(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("landing page arbeidsgiver with tiltakspakke 2", () => {
  beforeEach(() => {
    mockRouter.setCurrentUrl("/arbeidsgiver?narmestelederid=123");
  });

  const mockDialogmoteData = (
    tiltakspakke2Gruppe: Tiltakspakke2Gruppe,
    data?: Partial<DialogmoteData>,
  ) =>
    testServer.use(
      http.get("*/api/arbeidsgiver/*", () =>
        HttpResponse.json(createDialogmoteAG({ tiltakspakke2Gruppe, ...data })),
      ),
    );

  it("shows the meeting status above the new panels and hides the film for the tiltaksgruppe", async () => {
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
    expect(screen.queryByRole("heading", videoHeading)).not.toBeInTheDocument();
  });

  it("keeps the film for the control group", async () => {
    mockDialogmoteData("kontroll");

    render(<Home />);

    expect(
      await screen.findByRole("heading", videoHeading),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Dialogmøte 1" }),
    ).not.toBeInTheDocument();
  });
});
