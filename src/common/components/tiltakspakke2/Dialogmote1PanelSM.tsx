import { ExternalLinkIcon } from "@navikt/aksel-icons";
import {
  Accordion,
  BodyLong,
  BodyShort,
  Box,
  Link,
  List,
} from "@navikt/ds-react";
import DialogmotePanel, {
  type DialogmotePanelVariant,
} from "@/common/components/panel/DialogmotePanel";
import { IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL } from "@/common/constants/staticUrls";
import { tiltakspakke2InnholdTracker } from "@/observability/tiltakspakke2Telemetry";

const track = tiltakspakke2InnholdTracker("oversikt_sykmeldt");

const Dialogmote1PanelSM = ({
  variant,
}: {
  variant?: DialogmotePanelVariant;
}) => (
  <DialogmotePanel
    title="Dialogmøte 1"
    variant={variant}
    icon={
      variant === "section" ? (
        <BodyShort as="span" size="large" weight="semibold">
          1
        </BodyShort>
      ) : undefined
    }
    meta={variant === "section" ? "Med lederen din, innen sju uker" : undefined}
  >
    <BodyLong>
      Er du 100 % sykmeldt, skal lederen din som hovedregel invitere til
      dialogmøte 1 innen sju uker. Du kan også selv ta initiativ. Er du delvis i
      arbeid, kan dere holde møtet om en eller begge ønsker det.
    </BodyLong>
    <BodyLong>
      Hensikten er at dere går gjennom oppfølgingsplanen og oppdaterer den. Når
      du får innkalling, har du plikt til å delta. Det skal sikre at
      oppfølgingen stemmer med dine behov og hva du mener kan hjelpe deg
      tilbake. Det handler om hva du klarer å gjøre på jobb.
    </BodyLong>

    <Box
      background="accent-soft"
      borderColor="accent"
      borderWidth="0 0 0 4"
      borderRadius="4"
      paddingInline="space-16"
      paddingBlock="space-12"
    >
      <BodyLong weight="semibold">
        Du trenger ikke fortelle hva diagnosen er eller hvilken behandling du
        får.
      </BodyLong>
    </Box>

    <Accordion>
      <Accordion.Item onOpenChange={track.onOpenChange("unntak")}>
        <Accordion.Header>
          Det finnes noen unntak fra å gjennomføre møtet
        </Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Det er åpenbart at du snart er tilbake i full jobb, uten behov for
              tilrettelegging.
            </List.Item>
            <List.Item>
              Sykdommen din gjør at møtet ikke kan gjennomføres akkurat nå.
            </List.Item>
            <List.Item>
              Alvorlig sykdom som gjør at det ikke er aktuelt å komme tilbake i
              arbeid.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item onOpenChange={track.onOpenChange("hvem_med")}>
        <Accordion.Header>Hvem andre kan være med i møtet?</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>Du kan ha med tillitsvalgt eller verneombud.</List.Item>
            <List.Item>
              Du kan be om at den som sykmeldte deg blir med. Lederen din sender
              innkalling.
            </List.Item>
            <List.Item>
              Bedriftshelsetjenesten kan også inviteres dersom det er aktuelt.
            </List.Item>
            <List.Item>
              Nav er i utgangspunktet ikke med i dette møtet, men dere kan be om
              det.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item onOpenChange={track.onOpenChange("bidrag")}>
        <Accordion.Header>Hva forventes det at du bidrar med</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Hva du kan klare på jobb, nå eller etterhvert.
            </List.Item>
            <List.Item>
              Hva som skal til for at du kan komme tilbake på jobb, delvis eller
              helt.
            </List.Item>
            <List.Item>Hvordan dere skal holde kontakten fremover.</List.Item>
            <List.Item>Prøve ut tiltakene dere blir enige om.</List.Item>
          </List>
          <Link
            href={IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL}
            target="_blank"
            onClick={track.onLinkClick("idebanken")}
          >
            Se spørsmål som kan hjelpe deg å forberede deg til møtet
            <ExternalLinkIcon title="åpner i ny fane" />
          </Link>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  </DialogmotePanel>
);

export default Dialogmote1PanelSM;
