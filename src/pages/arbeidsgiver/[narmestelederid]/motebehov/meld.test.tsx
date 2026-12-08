import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import {
  act,
  render as renderWithoutDefaultCache,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import mockRouter from "next-router-mock";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { DIALOGMOTEDATA_AG } from "@/common/api/queries/arbeidsgiver/dialogmoteDataQueryAG";
import { NotificationProvider } from "@/context/NotificationContext";
import { createDialogmoteAG } from "@/mocks/data/factories/dialogmote";
import { meldMotebehovAGFixture } from "@/mocks/data/fixtures/form";
import { testServer } from "@/mocks/testServer";
import MeldBehov from "@/pages/arbeidsgiver/[narmestelederid]/motebehov/meld.page";
import type { Tiltakspakke2Gruppe } from "@/types/shared/tiltakspakke2";
import { render, screen } from "../../../../test/testUtils";

const apm = vi.hoisted(() => ({
  isInitialized: vi.fn(() => true),
  pushEvent: vi.fn(),
}));

vi.mock("@nais/apm", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nais/apm")>()),
  ...apm,
}));

describe("meld page arbeidsgiver", () => {
  beforeEach(() => {
    mockRouter.setCurrentUrl("/arbeidsgiver?narmestelederid=123");
  });

  it("should have no a11y violations", async () => {
    const { container } = render(<MeldBehov />);

    await act(async () => {
      const result = await axe(container);
      expect(result).toHaveNoViolations();
    });
  });

  describe("should post form", () => {
    it("with minimum inputs", async () => {
      const requestResolver = vi.fn();
      testServer.use(
        http.post("*/api/arbeidsgiver/motebehov", async ({ request }) => {
          requestResolver(await request.json());
          return new HttpResponse(null, { status: 200 });
        }),
      );

      const { user } = render(<MeldBehov />);

      await user.type(
        screen.getByRole("textbox", {
          name: /Hvorfor ønsker du et dialogmøte/i,
        }),
        "Dette er en begrunnelse",
      );
      await user.click(
        screen.getByRole("button", {
          name: "Be om møte",
        }),
      );

      await waitFor(() =>
        expect(requestResolver).toHaveBeenCalledWith({
          narmesteLederId: "123",
          formSubmission: {
            harMotebehov: true,
            formSnapshot: {
              formIdentifier: "motebehov-arbeidsgiver-meld",
              formSemanticVersion: "1.0.0",
              fieldSnapshots: [
                {
                  fieldId: "begrunnelseText",
                  fieldType: "TEXT",
                  label: "Hvorfor ønsker du et dialogmøte? (Må fylles ut)",
                  value: "Dette er en begrunnelse",
                  description:
                    "Hva ønsker du å ta opp i møtet? Hva tenker du at Nav kan bistå med? Ikke skriv sensitiv informasjon, for eksempel detaljerte opplysninger om helse.",
                },
                {
                  fieldId: "onskerSykmelderDeltarCheckbox",
                  fieldType: "CHECKBOX_SINGLE",
                  label:
                    "Jeg ønsker at sykmelder (lege/behandler) også deltar i møtet.",
                  value: false,
                },
                {
                  fieldId: "onskerTolkCheckbox",
                  fieldType: "CHECKBOX_SINGLE",
                  label: "Vi har behov for tolk.",
                  value: false,
                },
              ],
            },
          },
        }),
      );
    });

    it("with all inputs", async () => {
      const requestResolver = vi.fn();
      testServer.use(
        http.post("*/api/arbeidsgiver/motebehov", async ({ request }) => {
          requestResolver(await request.json());
          return new HttpResponse(null, { status: 200 });
        }),
      );

      const { user } = render(<MeldBehov />);

      await user.type(
        screen.getByRole("textbox", {
          name: /Hvorfor ønsker du et dialogmøte/i,
        }),
        "Dette er en begrunnelse",
      );

      await user.click(
        screen.getByRole("checkbox", {
          name: "Jeg ønsker at sykmelder (lege/behandler) også deltar i møtet.",
        }),
      );
      await user.type(
        screen.getByRole("textbox", {
          name: /Hvorfor ønsker du at lege\/behandler deltar/i,
        }),
        "Behandler må være med",
      );
      await user.click(
        screen.getByRole("checkbox", {
          name: "Vi har behov for tolk.",
        }),
      );
      await user.type(
        screen.getByRole("textbox", {
          name: /Hva slags tolk har dere behov for/i,
        }),
        "Engelsk tolk",
      );
      await user.click(
        screen.getByRole("button", {
          name: "Be om møte",
        }),
      );

      await waitFor(() =>
        expect(requestResolver).toHaveBeenCalledWith({
          narmesteLederId: "123",
          formSubmission: {
            harMotebehov: true,
            formSnapshot: {
              fieldSnapshots: meldMotebehovAGFixture,
              formIdentifier: "motebehov-arbeidsgiver-meld",
              formSemanticVersion: "1.0.0",
            },
          },
        }),
      );
    });
  });

  describe("tiltakspakke 2", () => {
    const tiltakspakke2Label =
      "Hvorfor ønsker du et dialogmøte med Nav? (Må fylles ut)";

    const mockDialogmoteData = (tiltakspakke2Gruppe: Tiltakspakke2Gruppe) => {
      vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_UI_PREVIEW_ENABLED", "true");
      testServer.use(
        http.get("*/api/arbeidsgiver/*", () =>
          HttpResponse.json(createDialogmoteAG({ tiltakspakke2Gruppe })),
        ),
      );
    };

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("explains what Nav can contribute and sends the new question to the tiltaksgruppe", async () => {
      mockDialogmoteData("tiltak");
      const requestResolver = vi.fn();
      testServer.use(
        http.post("*/api/arbeidsgiver/motebehov", async ({ request }) => {
          requestResolver(await request.json());
          return new HttpResponse(null, { status: 200 });
        }),
      );

      const { user } = render(<MeldBehov />);

      expect(
        await screen.findByRole("heading", {
          name: "Dette kan Nav bidra med i møtet",
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /Kontakt hjelpemiddelsentralen/ }),
      ).toHaveAttribute(
        "href",
        "https://www.nav.no/arbeidsgiver/hjelpemiddelsentral",
      );

      await user.type(
        screen.getByRole("textbox", { name: tiltakspakke2Label }),
        "Dette er en begrunnelse",
      );
      await user.click(screen.getByRole("button", { name: "Be om møte" }));

      await waitFor(() =>
        expect(requestResolver).toHaveBeenCalledWith(
          expect.objectContaining({
            formSubmission: expect.objectContaining({
              formSnapshot: expect.objectContaining({
                fieldSnapshots: expect.arrayContaining([
                  {
                    fieldId: "begrunnelseText",
                    fieldType: "TEXT",
                    label: tiltakspakke2Label,
                    value: "Dette er en begrunnelse",
                    description:
                      "Beskriv kort hva du vil ta opp i møtet og hva du ønsker at Nav bidrar med. Ikke skriv sensitiv informasjon, for eksempel detaljerte opplysninger om helse.",
                  },
                ]),
              }),
            }),
          }),
        ),
      );
    });

    it("measures the view and the sent request for the tiltaksgruppe", async () => {
      mockDialogmoteData("tiltak");
      apm.pushEvent.mockClear();
      testServer.use(
        http.post(
          "*/api/arbeidsgiver/motebehov",
          () => new HttpResponse(null, { status: 200 }),
        ),
      );
      const measured = (hendelse: string) =>
        expect(apm.pushEvent).toHaveBeenCalledWith(
          "aid_dialogmote",
          expect.objectContaining({
            hendelse,
            flate: "meld_behov_arbeidsgiver",
            gruppe: "tiltak",
            variant: "tiltak",
          }),
          "aid",
        );

      const { user } = render(<MeldBehov />);

      await waitFor(() => measured("vist"));
      await user.type(
        await screen.findByRole("textbox", { name: tiltakspakke2Label }),
        "Dette er en begrunnelse",
      );
      await user.click(screen.getByRole("button", { name: "Be om møte" }));

      await waitFor(() => measured("sendt"));
    });

    it("measures a saved request even when the navigation afterwards fails", async () => {
      mockDialogmoteData("tiltak");
      apm.pushEvent.mockClear();
      const push = vi
        .spyOn(mockRouter, "push")
        .mockRejectedValueOnce(new Error("Navigation failed"));
      testServer.use(
        http.post(
          "*/api/arbeidsgiver/motebehov",
          () => new HttpResponse(null, { status: 200 }),
        ),
      );

      try {
        const { user } = render(<MeldBehov />);
        await user.type(
          await screen.findByRole("textbox", { name: tiltakspakke2Label }),
          "Dette er en begrunnelse",
        );
        await user.click(screen.getByRole("button", { name: "Be om møte" }));

        await waitFor(() =>
          expect(apm.pushEvent).toHaveBeenCalledWith(
            "aid_dialogmote",
            expect.objectContaining({ hendelse: "sendt" }),
            "aid",
          ),
        );
      } finally {
        push.mockRestore();
      }
    });

    it("uses the group from the first settled request of the visit for the form and the measurements", async () => {
      vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_UI_PREVIEW_ENABLED", "true");
      apm.pushEvent.mockClear();
      let releaseRefetch = () => {};
      const refetchReleased = new Promise<void>((resolve) => {
        releaseRefetch = resolve;
      });
      testServer.use(
        http.get("*/api/arbeidsgiver/*", async () => {
          await refetchReleased;
          return HttpResponse.json(
            createDialogmoteAG({ tiltakspakke2Gruppe: "tiltak" }),
          );
        }),
        http.post(
          "*/api/arbeidsgiver/motebehov",
          () => new HttpResponse(null, { status: 200 }),
        ),
      );
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      queryClient.setQueryData(
        [DIALOGMOTEDATA_AG],
        createDialogmoteAG({ tiltakspakke2Gruppe: "ukjent" }),
      );
      const user = userEvent.setup({ delay: null });

      renderWithoutDefaultCache(<MeldBehov />, {
        wrapper: ({ children }) => (
          <QueryClientProvider client={queryClient}>
            <NotificationProvider>{children}</NotificationProvider>
          </QueryClientProvider>
        ),
      });

      expect(
        screen.queryByRole("button", { name: "Be om møte" }),
      ).not.toBeInTheDocument();

      releaseRefetch();
      await screen.findByRole("textbox", { name: tiltakspakke2Label });
      act(() => {
        queryClient.setQueryData(
          [DIALOGMOTEDATA_AG],
          createDialogmoteAG({ tiltakspakke2Gruppe: "ukjent" }),
        );
      });
      await user.type(
        screen.getByRole("textbox", { name: tiltakspakke2Label }),
        "Dette er en begrunnelse",
      );
      await user.click(screen.getByRole("button", { name: "Be om møte" }));

      const measured = (hendelse: string) =>
        expect(apm.pushEvent).toHaveBeenCalledWith(
          "aid_dialogmote",
          expect.objectContaining({
            hendelse,
            gruppe: "tiltak",
            variant: "tiltak",
          }),
          "aid",
        );
      await waitFor(() => measured("sendt"));
      measured("vist");
      expect(apm.pushEvent).not.toHaveBeenCalledWith(
        "aid_dialogmote",
        expect.objectContaining({ gruppe: "ukjent" }),
        "aid",
      );
    });

    it("waits for a refetch paused while offline before it locks the group", async () => {
      apm.pushEvent.mockClear();
      mockDialogmoteData("tiltak");
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      queryClient.setQueryData(
        [DIALOGMOTEDATA_AG],
        createDialogmoteAG({ tiltakspakke2Gruppe: "ukjent" }),
      );
      onlineManager.setOnline(false);
      try {
        renderWithoutDefaultCache(<MeldBehov />, {
          wrapper: ({ children }) => (
            <QueryClientProvider client={queryClient}>
              <NotificationProvider>{children}</NotificationProvider>
            </QueryClientProvider>
          ),
        });

        expect(
          screen.queryByRole("button", { name: "Be om møte" }),
        ).not.toBeInTheDocument();

        act(() => onlineManager.setOnline(true));

        expect(
          await screen.findByRole("textbox", { name: tiltakspakke2Label }),
        ).toBeInTheDocument();
        expect(apm.pushEvent).toHaveBeenCalledWith(
          "aid_dialogmote",
          expect.objectContaining({
            hendelse: "vist",
            gruppe: "tiltak",
            variant: "tiltak",
          }),
          "aid",
        );
        expect(apm.pushEvent).not.toHaveBeenCalledWith(
          "aid_dialogmote",
          expect.objectContaining({ gruppe: "ukjent" }),
          "aid",
        );
      } finally {
        onlineManager.setOnline(true);
      }
    });

    it("keeps the current form for the control group", async () => {
      mockDialogmoteData("kontroll");

      render(<MeldBehov />);

      expect(
        await screen.findByRole("textbox", {
          name: "Hvorfor ønsker du et dialogmøte? (Må fylles ut)",
        }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("heading", {
          name: "Dette kan Nav bidra med i møtet",
        }),
      ).not.toBeInTheDocument();
    });
  });

  it("should render error summary when required inputs is invalid", async () => {
    const { user } = render(<MeldBehov />);

    await user.click(
      screen.getByRole("checkbox", {
        name: "Jeg ønsker at sykmelder (lege/behandler) også deltar i møtet.",
      }),
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: "Vi har behov for tolk.",
      }),
    );
    await user.click(
      screen.getByRole("button", {
        name: "Be om møte",
      }),
    );

    const errorSummaryHeading = await screen.findByRole("heading", {
      name: "For å gå videre må du rette opp følgende:",
    });
    expect(errorSummaryHeading).toBeInTheDocument();
    const errorSummaryList = screen.getAllByRole("list").find((list) =>
      within(list).queryByRole("link", {
        name: "Du må oppgi hvorfor du ønsker et dialogmøte.",
      }),
    );
    expect(errorSummaryList).toBeDefined();
    const errorSummary = within(errorSummaryList as HTMLElement);

    expect(
      errorSummary.getByRole("link", {
        name: "Du må oppgi hvorfor du ønsker et dialogmøte.",
      }),
    ).toBeInTheDocument();
    expect(
      errorSummary.getByRole("link", {
        name: "Du må begrunne hvorfor du ønsker at behandler deltar.",
      }),
    ).toBeInTheDocument();
    expect(
      errorSummary.getByRole("link", {
        name: "Du må oppgi hva slags tolk dere har behov for.",
      }),
    ).toBeInTheDocument();
  });
});
