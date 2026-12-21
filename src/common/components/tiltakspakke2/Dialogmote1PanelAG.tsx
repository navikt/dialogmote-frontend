import { ExternalLinkIcon } from "@navikt/aksel-icons";
import {
  Accordion,
  BodyLong,
  BodyShort,
  Heading,
  Link,
  List,
} from "@navikt/ds-react";
import DialogmotePanel, {
  type DialogmotePanelVariant,
} from "@/common/components/panel/DialogmotePanel";
import { IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL } from "@/common/constants/staticUrls";
import { tiltakspakke2InnholdTracker } from "@/observability/tiltakspakke2Telemetry";

const track = tiltakspakke2InnholdTracker("oversikt_arbeidsgiver");

const Dialogmote1PanelAG = ({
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
    meta={
      variant === "section" ? "Med arbeidstakeren, innen sju uker" : undefined
    }
  >
    <BodyLong>
      I dialogmøte 1 går du og arbeidstakeren din gjennom oppfølgingsplanen og
      oppdaterer den. Målet er å finne ut hva som skal til for å hindre at
      sykefraværet blir unødvendig langt.
    </BodyLong>

    <Heading
      size={variant === "section" ? "xsmall" : "small"}
      level={variant === "section" ? "4" : "3"}
    >
      Når skal dere ha møtet?
    </Heading>
    <BodyLong>
      Ved 100 % sykmelding skal du som hovedregel kalle inn til dialogmøte 1
      innen 7 uker. Ved gradert sykmelding holdes møtet hvis en av dere ønsker
      det eller den som sykmelder mener det er et behov. Dialogmøte 1 kommer i
      tillegg til samtaler dere ellers har.
    </BodyLong>

    <Accordion>
      <Accordion.Item onOpenChange={track.onOpenChange("forberede")}>
        <Accordion.Header>Slik forbereder du deg</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>Kall inn de som skal være med i møtet.</List.Item>
            <List.Item>
              Ha klar en oversikt over hva dere har gjort så langt
              (oppfølgingsplanen).
            </List.Item>
            <List.Item>
              Tenk gjennom hva som har fungert, er det behov for endringer, kan
              det tilrettelegges på andre måter etc.
            </List.Item>
          </List>
          <Link
            href={IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL}
            target="_blank"
            onClick={track.onLinkClick("idebanken")}
          >
            Få tips og forslag til spørsmål til samtalen med arbeidstakeren
            <ExternalLinkIcon title="åpner i ny fane" />
          </Link>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item onOpenChange={track.onOpenChange("hvem_med")}>
        <Accordion.Header>Hvem andre kan være med i møtet?</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Arbeidstaker kan be om at tillitsvalgt eller verneombud deltar.
            </List.Item>
            <List.Item>
              Du kan foreslå at sykmelder deltar, men arbeidstakeren må
              samtykke.
            </List.Item>
            <List.Item>
              Bedriftshelsetjenesten kan også inviteres dersom det er aktuelt.
            </List.Item>
            <List.Item>
              Nav er i utgangspunktet ikke med, men dere kan be om det.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item onOpenChange={track.onOpenChange("bidrag")}>
        <Accordion.Header>
          Hva er det forventet at arbeidstakeren bidrar med?
        </Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>Delta i møtet.</List.Item>
            <List.Item>Evaluere og oppdatere oppfølgingsplanen.</List.Item>
            <List.Item>
              Si noe om sitt behov for tilrettelegging, arbeidsevne og om
              sykefraværet er arbeidsrelatert, men uten å måtte si noe om
              diagnose.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item onOpenChange={track.onOpenChange("etter_mote")}>
        <Accordion.Header>Hva gjør du etter møtet?</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Oppdatere oppfølgingsplanen med det dere ble enige om i møtet.
            </List.Item>
            <List.Item>
              Dele oppdatert plan med arbeidstaker. Følge opp det dere har
              avtalt.
            </List.Item>
            <List.Item>
              Vurdere om planen bør deles med fastlegen eller Nav.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item onOpenChange={track.onOpenChange("unntak")}>
        <Accordion.Header>
          Det finnes noen unntak fra å gjennomføre møtet
        </Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Det er åpenbart at arbeidstaker snart er tilbake i full jobb, uten
              tilrettelegging.
            </List.Item>
            <List.Item>
              Sykdommen gjør at møtet ikke kan gjennomføres akkurat nå.
            </List.Item>
            <List.Item>
              Arbeidstaker er alvorlig syk og vil ikke kunne komme tilbake i
              arbeid.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  </DialogmotePanel>
);

export default Dialogmote1PanelAG;
