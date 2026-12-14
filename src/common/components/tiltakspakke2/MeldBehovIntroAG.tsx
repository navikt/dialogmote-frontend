import { BodyLong, Heading, Link, List, ReadMore } from "@navikt/ds-react";
import {
  ARBEIDSGIVER_HJELPEMIDDELSENTRAL_URL,
  KONTAKT_INFO_URL_AG,
} from "@/common/constants/staticUrls";
import { tiltakspakke2InnholdTracker } from "@/observability/tiltakspakke2Telemetry";

const track = tiltakspakke2InnholdTracker("meld_behov_arbeidsgiver");

const MeldBehovIntroAG = () => (
  <div className="mb-8 flex flex-col gap-6">
    <BodyLong size="large">
      Dialogmøte med Nav er et møte mellom deg, arbeidstakeren din, en
      Nav-veileder og eventuelt sykmelder for å finne ut hva som skal til for at
      arbeidstaker kommer tilbake i arbeid.
    </BodyLong>

    <div className="flex flex-col gap-3">
      <Heading size="small" level="2">
        Dette kan Nav bidra med i møtet
      </Heading>
      <List>
        <List.Item>
          Vurdere om arbeidstakeren din trenger tiltak fra Nav for å være i
          arbeid.
        </List.Item>
        <List.Item>
          Drøfte og gi råd når dere står fast med tilretteleggingen på
          arbeidsplassen.
        </List.Item>
        <List.Item>
          Være en objektiv part i samspillet mellom dere som er med i møtet.
        </List.Item>
      </List>
      <ReadMore
        header="Spørsmål du kan få hjelp med utenom dialogmøte med Nav"
        onOpenChange={track.onOpenChange("hjelp_utenom_mote")}
      >
        <List>
          <List.Item>
            <strong>
              Veiledning og råd om hjelpemidler og tilrettelegging av det
              fysiske miljøet på arbeidsplassen.
            </strong>{" "}
            <Link
              href={ARBEIDSGIVER_HJELPEMIDDELSENTRAL_URL}
              onClick={track.onLinkClick("hjelpemiddelsentral")}
            >
              Kontakt hjelpemiddelsentralen.
            </Link>
          </List.Item>
          <List.Item>
            <strong>Generell oppfølging og ytelser.</strong>{" "}
            <Link
              href={KONTAKT_INFO_URL_AG}
              onClick={track.onLinkClick("kontakt_nav")}
            >
              Kontakt Nav.
            </Link>
          </List.Item>
          <List.Item>
            <strong>Arbeidstakers funksjonsevne.</strong> Del oppfølgingsplan
            eller inviter fastlegen til dialogmøte 1.
          </List.Item>
        </List>
      </ReadMore>
    </div>

    <hr style={{ borderColor: "var(--ax-border-neutral-subtle)" }} />
  </div>
);

export default MeldBehovIntroAG;
