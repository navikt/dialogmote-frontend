import mockRouter from "next-router-mock";
import { describe, expect, it } from "vitest";
import type { Motebehov } from "@/types/shared/motebehov";
import { render, screen } from "../../../test/testUtils";
import DialogmoteMedNavPanelAG from "./DialogmoteMedNavPanelAG";
import DialogmoteMedNavPanelSM from "./DialogmoteMedNavPanelSM";
import { getDialogmoteMedNavSkjemaType } from "./getDialogmoteMedNavSkjemaType";

describe("Dialogmøter med Nav panels", () => {
  const planReminder =
    "Husk å sende en oppdatert oppfølgingsplan til Nav senest én uke før dialogmøtet med Nav.";

  it("shows the employer's content and request link", () => {
    mockRouter.setCurrentUrl({
      pathname: "/arbeidsgiver/[narmestelederid]",
      query: { narmestelederid: "test-leder" },
    });
    const { rerender } = render(
      <DialogmoteMedNavPanelAG skjemaType="MELD_BEHOV" />,
    );

    expect(
      screen.getByText(
        "Dialogmøte med Nav er et møte mellom deg, arbeidstakeren, en Nav-veileder og eventuelt sykmelder for å finne ut hva som skal til for at arbeidstakeren din kommer tilbake i arbeid.",
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", {
        name: "Når er det første dialogmøte med Nav?",
      }),
    ).toBeVisible();
    expect(screen.getByText(planReminder)).toBeVisible();
    expect(
      screen.getByRole("link", {
        name: "Be om et dialogmøte med Nav (skjema)",
      }),
    ).toHaveAttribute("href", "/arbeidsgiver/test-leder/motebehov/meld");

    rerender(<DialogmoteMedNavPanelAG />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("shows the employee's content without the employer's plan reminder", () => {
    mockRouter.setCurrentUrl("/sykmeldt");
    const { rerender } = render(
      <DialogmoteMedNavPanelSM skjemaType="MELD_BEHOV" />,
    );

    expect(
      screen.getByText(
        "Dialogmøte med Nav er et møte mellom deg, lederen din, en Nav-veileder og eventuelt sykmelder for å finne ut hva som skal til for at du kommer tilbake i arbeid.",
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Når er det dialogmøte med Nav?" }),
    ).toBeVisible();
    expect(screen.queryByText(planReminder)).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Be om et dialogmøte med Nav (skjema)",
      }),
    ).toHaveAttribute("href", "/sykmeldt/motebehov/meld");

    rerender(<DialogmoteMedNavPanelSM />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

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
