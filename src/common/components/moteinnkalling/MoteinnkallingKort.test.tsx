import mockRouter from "next-router-mock";
import { beforeEach, describe, expect, it } from "vitest";
import { createInnkallelseBrev } from "@/mocks/data/factories/brev";
import { render, screen } from "../../../test/testUtils";
import MoteinnkallingKort from "./MoteinnkallingKort";

describe("MoteinnkallingKort", () => {
  beforeEach(() => {
    mockRouter.setCurrentUrl("/sykmeldt");
  });

  it("shows when and where the meeting is and asks for an answer", () => {
    render(
      <MoteinnkallingKort
        moteinnkalling={createInnkallelseBrev({
          tid: "2027-01-30T10:00:00",
          sted: "Nav Grünerløkka",
          videoLink: null,
        })}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Du er innkalt til dialogmøte" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Lørdag 30. januar 2027 kl. 10.00"),
    ).toBeInTheDocument();
    expect(screen.getByText("Nav Grünerløkka")).toBeInTheDocument();
    expect(
      screen.getByText("Gi beskjed om tid og sted passer."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Se innkallingen og svar" }),
    ).toBeInTheDocument();
  });

  it("shows a video meeting instead of the place when there is a video link", () => {
    render(
      <MoteinnkallingKort
        moteinnkalling={createInnkallelseBrev({
          sted: "Digitalt",
          videoLink: "https://video.nav.no/webapp2",
        })}
      />,
    );

    expect(screen.getByText("Videomøte")).toBeInTheDocument();
    expect(screen.queryByText("Digitalt")).not.toBeInTheDocument();
  });

  it("shows the answer and no longer asks for one after the user has answered", () => {
    render(
      <MoteinnkallingKort
        moteinnkalling={createInnkallelseBrev({
          svar: {
            svarType: "KOMMER",
            svarTidspunkt: "2027-01-01T10:00:00",
            svarTekst: null,
          },
        })}
      />,
    );

    expect(
      screen.getByText("Du har svart at du kommer til dette dialogmøtet."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Gi beskjed om tid og sted passer."),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Se innkallingen" }),
    ).toBeInTheDocument();
  });
});
