import { describe, expect, it } from "vitest";
import { render, screen } from "../../../test/testUtils";
import Dialogmote1PanelAG from "./Dialogmote1PanelAG";
import Dialogmote1PanelSM from "./Dialogmote1PanelSM";

describe("Dialogmøte 1 panels", () => {
  it("keeps the diagnosis information visible to the sick-listed person", () => {
    render(<Dialogmote1PanelSM />);

    expect(
      screen.getByText(
        "Du trenger ikke fortelle om diagnosen. Det er hva du kan gjøre på jobb, som er tema i møtet.",
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Slik kan du forberede deg" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("shows the employer's preparation guidance in a collapsed section", () => {
    render(<Dialogmote1PanelAG />);

    expect(
      screen.getByRole("button", { name: "Slik forbereder du deg" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("heading", {
        name: "Dialogmøte 1 med arbeidstakeren",
      }),
    ).toBeInTheDocument();
  });
});
