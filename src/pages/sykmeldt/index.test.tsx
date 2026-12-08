import { waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import mockRouter from "next-router-mock";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDialogmoteSM } from "@/mocks/data/factories/dialogmote";
import { testServer } from "@/mocks/testServer";
import Home from "@/pages/sykmeldt/index.page";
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

describe("landing page sykmeldt with tiltakspakke 2 preview", () => {
  beforeEach(() => {
    mockRouter.setCurrentUrl("/sykmeldt");
    vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_UI_PREVIEW_ENABLED", "true");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const mockDialogmoteData = (tiltakspakke2Gruppe: Tiltakspakke2Gruppe) =>
    testServer.use(
      http.get("*/api/sykmeldt", () =>
        HttpResponse.json(createDialogmoteSM({ tiltakspakke2Gruppe })),
      ),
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
  });

  it("keeps the current page for the control group", async () => {
    mockDialogmoteData("kontroll");

    render(<Home />);

    expect(
      await screen.findByRole("link", veilederInfoLink),
    ).toBeInTheDocument();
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
