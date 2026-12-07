import { ExternalLinkIcon } from "@navikt/aksel-icons";
import {
  Accordion,
  BodyLong,
  Heading,
  InfoCard,
  Link,
  List,
} from "@navikt/ds-react";
import type { ReactNode } from "react";
import DialogmotePanel from "@/common/components/panel/DialogmotePanel";
import { IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL } from "@/common/constants/staticUrls";

const Dialogmote1PanelSM = () => (
  <DialogmotePanel title="Dialogmøte 1 med lederen din">
    <BodyLong>
      Dialogmøte 1 er et møte mellom deg og lederen din. Dere går gjennom
      oppfølgingsplanen sammen og ser på hva som har fungert, hva som ikke har
      fungert, og hva dere vil prøve nå. Du forteller hva du kan gjøre på jobb,
      og dere blir enige om neste steg.
    </BodyLong>

    <InfoCard data-color="info">
      <InfoCard.Content>
        Du trenger ikke fortelle om diagnosen. Det er hva du kan gjøre på jobb,
        som er tema i møtet.
      </InfoCard.Content>
    </InfoCard>

    <div>
      <Heading size="small" level="3">
        Når skal dere ha møtet?
      </Heading>
      <BodyLong>
        Er du helt sykmeldt, skal lederen din kalle deg inn til dialogmøte 1
        innen 7 uker. Er du delvis i arbeid, holder dere møtet hvis du, lederen
        din eller den som sykmelder deg ønsker det. Når lederen din kaller inn,
        skal du delta.
      </BodyLong>
    </div>

    <Accordion>
      <Accordion.Item>
        <Accordion.Header>Hvem kan være med?</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>Du kan ha med tillitsvalgt eller verneombud.</List.Item>
            <List.Item>
              Du kan be om at den som sykmelder deg blir med. Da skal lederen
              din kalle hen inn.
            </List.Item>
            <List.Item>
              Nav er ikke med, men du eller lederen din kan be om at Nav eller
              bedriftshelsetjenesten blir med.
            </List.Item>
            <List.Item>
              Du og lederen din finner ut om møtet skal være fysisk, digitalt
              eller på telefon.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item>
        <Accordion.Header>Hva du skal bidra med</Accordion.Header>
        <Accordion.Content>
          <List>
            <List.Item>
              Du forteller hva du kan og ikke kan gjøre på jobb nå.
            </List.Item>
            <List.Item>
              Du er med på å lage og oppdatere oppfølgingsplanen.
            </List.Item>
            <List.Item>
              Lederen din får den samme forklaringen av dialogmøte 1 hos Nav.
            </List.Item>
          </List>
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item>
        <Accordion.Header>Slik kan du forberede deg</Accordion.Header>
        <Accordion.Content>
          <HeadingBlock title="Dette kan lederen din spørre om">
            <List>
              <List.Item>
                Hva du kan klare på jobb nå, alene eller etter hvert
              </List.Item>
              <List.Item>
                Hva som skal til for at du kan komme tilbake eller jobbe mer
              </List.Item>
              <List.Item>Hvordan dere skal holde kontakten fremover</List.Item>
            </List>
          </HeadingBlock>
          <HeadingBlock title="Dette trenger du ikke svare på">
            <List>
              <List.Item>Hvilken diagnose du har</List.Item>
              <List.Item>Hvilken behandling du får</List.Item>
            </List>
          </HeadingBlock>
          <BodyLong>
            Du bestemmer selv hva du vil fortelle om helsa di.
          </BodyLong>
          <Link href={IDEBANKEN_SAMTALER_VED_SYKEFRAVAER_URL} target="_blank">
            Se spørsmål som kan hjelpe deg å forberede deg til møtet
            <ExternalLinkIcon title="åpner i ny fane" />
          </Link>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  </DialogmotePanel>
);

const HeadingBlock = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div>
    <Heading size="xsmall" level="4">
      {title}
    </Heading>
    {children}
  </div>
);

export default Dialogmote1PanelSM;
