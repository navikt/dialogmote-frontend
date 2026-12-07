import { ExternalLinkIcon } from "@navikt/aksel-icons";
import { Accordion, BodyLong, Heading, Link, List } from "@navikt/ds-react";
import DialogmotePanel from "@/common/components/panel/DialogmotePanel";
import { IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL } from "@/common/constants/staticUrls";

const Dialogmote1PanelAG = () => (
  <DialogmotePanel title="Dialogmøte 1 med arbeidstakeren">
    <BodyLong>
      Dialogmøte 1 er et møte du kaller inn til. Der går du og arbeidstakeren
      gjennom oppfølgingsplanen sammen. Dere ser på hva som har fungert, hva som
      ikke har fungert, og hva dere vil prøve nå. Etterpå oppdaterer dere
      planen.
    </BodyLong>

    <div>
      <Heading size="small" level="3">
        Når skal dere ha møtet?
      </Heading>
      <BodyLong>
        Er arbeidstakeren helt sykmeldt, skal du kalle inn til dialogmøte 1
        innen 7 uker. Er arbeidstakeren delvis i arbeid, holder dere møtet hvis
        du eller den som er sykmeldt ønsker det. Samtalene dere har underveis,
        erstatter ikke møtet.
      </BodyLong>
    </div>

    <Accordion>
      <Accordion.Item>
        <Accordion.Header>Slik forbereder du deg</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Sjekk at oppfølgingsplanen er laget sammen med arbeidstakeren.
            </List.Item>
            <List.Item>
              Kall inn arbeidstakeren, og fortell at dere skal gå gjennom
              planen.
            </List.Item>
            <List.Item>
              Tenk gjennom hva du kan tilrettelegge, for eksempel andre
              oppgaver, kortere dager eller å jobbe et annet sted. Snakk om
              jobben, ikke om diagnosen.
            </List.Item>
          </List>
          <Link href={IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL} target="_blank">
            Få tips og forslag til spørsmål til samtalen med arbeidstakeren
            <ExternalLinkIcon title="åpner i ny fane" />
          </Link>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item>
        <Accordion.Header>Hvem kan være med?</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Arbeidstakeren kan ha med tillitsvalgt eller verneombud.
            </List.Item>
            <List.Item>
              Hvis arbeidstakeren ønsker det, kaller du også inn den som
              sykmelder.
            </List.Item>
            <List.Item>
              Nav er ikke med, men du eller arbeidstakeren kan be om at Nav
              eller bedriftshelsetjenesten blir med.
            </List.Item>
            <List.Item>
              Du og arbeidstakeren finner ut om møtet skal være fysisk, digitalt
              eller på telefon.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item>
        <Accordion.Header>Hva arbeidstakeren skal bidra med</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Arbeidstakeren skal delta i dialogmøte 1 når du kaller inn.
            </List.Item>
            <List.Item>
              Arbeidstakeren skal være med på å lage og oppdatere
              oppfølgingsplanen.
            </List.Item>
            <List.Item>
              Arbeidstakeren forteller hva hen kan og ikke kan gjøre på jobb,
              men trenger ikke fortelle om diagnosen.
            </List.Item>
            <List.Item>
              Arbeidstakeren får den samme forklaringen av dialogmøte 1 hos Nav.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  </DialogmotePanel>
);

export default Dialogmote1PanelAG;
