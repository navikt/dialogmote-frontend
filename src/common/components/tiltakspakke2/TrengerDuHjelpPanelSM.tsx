import { PersonHeadsetIcon } from "@navikt/aksel-icons";
import { BodyShort, InfoCard, LinkCard, List } from "@navikt/ds-react";
import NextLink from "next/link";
import { Events } from "@/common/analytics/events";
import CircledIcon from "@/common/components/icon/CircledIcon";
import { KONTAKT_INFO_URL_SM } from "@/common/constants/staticUrls";
import { useAnalytics } from "@/common/hooks/useAnalytics";

const TrengerDuHjelpPanelSM = () => {
  const { trackEvent } = useAnalytics();

  return (
    <InfoCard data-color="neutral">
      <InfoCard.Header>
        <InfoCard.Title>Trenger du hjelp med noe annet?</InfoCard.Title>
      </InfoCard.Header>
      <InfoCard.Content>
        <BodyShort>Kontakt oss hvis</BodyShort>
        <List>
          <List.Item>det er vanskelig å snakke med lederen din</List.Item>
          <List.Item>du har spørsmål om sykepenger</List.Item>
          <List.Item>
            du trenger hjelp med noe annet enn oppfølging på jobb
          </List.Item>
        </List>
        <LinkCard>
          <LinkCard.Icon>
            <CircledIcon icon={<PersonHeadsetIcon fontSize="1.5rem" />} />
          </LinkCard.Icon>
          <LinkCard.Title>
            <LinkCard.Anchor asChild>
              <NextLink
                href={KONTAKT_INFO_URL_SM}
                onClick={() => trackEvent(Events.KontaktOss)}
              >
                Kontakt Nav
              </NextLink>
            </LinkCard.Anchor>
          </LinkCard.Title>
          <LinkCard.Description>
            Skriv til oss, chat eller ring.
          </LinkCard.Description>
        </LinkCard>
      </InfoCard.Content>
    </InfoCard>
  );
};

export default TrengerDuHjelpPanelSM;
