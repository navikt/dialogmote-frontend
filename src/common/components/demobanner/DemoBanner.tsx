import {
  BodyLong,
  GlobalAlert,
  HStack,
  Select,
  VStack,
} from "@navikt/ds-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  useActiveTestScenario,
  useSetActiveTestScenario,
} from "@/common/api/queries/testScenarioQueries";
import {
  DEMO_TILTAKSPAKKE_VARIANT_COOKIE,
  DEMO_TILTAKSPAKKE_VARIANTS,
  type DemoTiltakspakkeVariant,
} from "@/common/demoTiltakspakkeVariant";
import { useAudience, useLandingUrl } from "@/common/hooks/routeHooks";
import type { TestScenario } from "@/server/data/mock/getMockDb";

const readVariant = (): DemoTiltakspakkeVariant =>
  document.cookie
    .split("; ")
    .includes(`${DEMO_TILTAKSPAKKE_VARIANT_COOKIE}=tiltakspakke-2`)
    ? "tiltakspakke-2"
    : "standard";

export const DemoBanner = () => {
  const router = useRouter();
  const { isAudienceSykmeldt } = useAudience();
  const landingUrl = useLandingUrl();
  const activeScenario = useActiveTestScenario();
  const setScenario = useSetActiveTestScenario();
  const queryClient = useQueryClient();
  const [variant, setVariant] = useState<DemoTiltakspakkeVariant>("standard");

  // The cookie is only readable in the browser, so it is read after hydration.
  useEffect(() => setVariant(readVariant()), []);

  const changeVariant = async (nextVariant: DemoTiltakspakkeVariant) => {
    setVariant(nextVariant);
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    // biome-ignore lint/suspicious/noDocumentCookie: the API routes read the demo choice from this cookie
    document.cookie = `${DEMO_TILTAKSPAKKE_VARIANT_COOKIE}=${nextVariant}; path=/; SameSite=Lax${secure}`;
    // A request still in flight was sent with the old choice, and a refetch would reuse it.
    await queryClient.cancelQueries();
    await queryClient.invalidateQueries();
  };

  const hasLandingPage =
    isAudienceSykmeldt || typeof router.query.narmestelederid === "string";

  const changeScenario = (scenario: TestScenario) =>
    setScenario.mutate(scenario, {
      onSuccess: () => {
        if (hasLandingPage && router.asPath !== landingUrl) {
          router.push(landingUrl);
        }
      },
    });

  return (
    <GlobalAlert
      className="mx-auto my-8 w-4/5 max-w-4xl"
      status="warning"
      centered={false}
    >
      <GlobalAlert.Content>
        <VStack gap="space-16">
          <BodyLong>
            Dette er en demoside og inneholder ikke dine personlige data.
          </BodyLong>
          <HStack gap="space-16" wrap>
            <Select
              size="small"
              label="Variant"
              value={variant}
              onChange={(event) =>
                void changeVariant(
                  event.target.value as DemoTiltakspakkeVariant,
                )
              }
            >
              {DEMO_TILTAKSPAKKE_VARIANTS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              className="max-w-xs"
              size="small"
              label="Scenario"
              value={activeScenario.data ?? ""}
              disabled={!activeScenario.data || setScenario.isPending}
              aria-busy={activeScenario.isPending || setScenario.isPending}
              description={
                activeScenario.isError
                  ? "Kunne ikke hente scenario. Prøv å laste siden på nytt."
                  : undefined
              }
              error={
                setScenario.isError
                  ? "Kunne ikke bytte scenario. Prøv igjen."
                  : undefined
              }
              onChange={(event) =>
                changeScenario(event.target.value as TestScenario)
              }
            >
              <optgroup label="Møtebehov">
                <option value="MELD_BEHOV">Meld møtebehov</option>
                <option value="SVAR_BEHOV">Svar på møtebehov</option>
                <option value="MOTEBEHOV_MELDT">Møtebehov meldt</option>
                <option value="MOTEBEHOV_SVART_JA">Svart ja på behov</option>
              </optgroup>
              <optgroup label="Dialogmøte">
                <option value="DIALOGMOTE_INNKALLING">
                  Innkalling til Dialogmøte
                </option>
                <option value="DIALOGMOTE_ENDRET">Endret Dialogmøte</option>
                <option value="DIALOGMOTE_ENDRET_V2">
                  Endret Dialogmøte (ENDRET)
                </option>
                <option value="DIALOGMOTE_AVLYST">Avlyst Dialogmøte</option>
                <option value="DIALOGMOTE_REFERAT">
                  Referat etter dialogmøte
                </option>
              </optgroup>
            </Select>
          </HStack>
        </VStack>
      </GlobalAlert.Content>
    </GlobalAlert>
  );
};
