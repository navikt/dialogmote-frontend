import { describe, expect, it, vi } from "vitest";
import { render, screen } from "../../../test/testUtils";
import Dialogmote1PanelAG from "./Dialogmote1PanelAG";
import Dialogmote1PanelSM from "./Dialogmote1PanelSM";

const apm = vi.hoisted(() => ({
  isInitialized: vi.fn(() => true),
  pushEvent: vi.fn(),
}));

vi.mock("@nais/apm", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nais/apm")>()),
  ...apm,
}));

describe("Dialogmøte 1 panels", () => {
  it("keeps the diagnosis information visible to the sick-listed person", () => {
    render(<Dialogmote1PanelSM />);

    expect(
      screen.getByText(
        "Du trenger ikke fortelle hva diagnosen er eller hvilken behandling du får.",
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("button", {
        name: "Hva forventes det at du bidrar med?",
      }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("shows the employer's preparation guidance in a collapsed section", () => {
    render(<Dialogmote1PanelAG />);

    expect(
      screen.getByRole("button", { name: "Slik forbereder du deg" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("heading", { name: "Dialogmøte 1" }),
    ).toBeInTheDocument();
  });

  it("measures which section the employer opens", async () => {
    apm.pushEvent.mockClear();
    const { user } = render(<Dialogmote1PanelAG />);

    await user.click(
      screen.getByRole("button", {
        name: "Det finnes noen unntak fra å gjennomføre møtet",
      }),
    );

    expect(apm.pushEvent).toHaveBeenCalledOnce();
    expect(apm.pushEvent).toHaveBeenCalledWith(
      "aid_dialogmote",
      expect.objectContaining({
        hendelse: "aapnet",
        flate: "oversikt_arbeidsgiver",
        element: "unntak",
      }),
      "aid",
    );
  });
});
