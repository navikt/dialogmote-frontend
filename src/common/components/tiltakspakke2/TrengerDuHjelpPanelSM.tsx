import { PersonHeadsetIcon } from "@navikt/aksel-icons";
import { Box, Heading, LinkCard, List } from "@navikt/ds-react";
import NextLink from "next/link";
import { Events } from "@/common/analytics/events";
import CircledIcon from "@/common/components/icon/CircledIcon";
import { KONTAKT_INFO_URL_SM } from "@/common/constants/staticUrls";
import { useAnalytics } from "@/common/hooks/useAnalytics";

const TrengerDuHjelpPanelSM = () => {
  const { trackEvent } = useAnalytics();

  return (
    <Box
      className="mb-8 flex flex-col gap-2"
      background="neutral-soft"
      borderRadius="8"
      padding="space-16"
    >
      <Heading size="small" level="2">
        Trenger du hjelp med noe annet?
      </Heading>
      <List>
        <List.Item>det er vanskelig å snakke med lederen din</List.Item>
        <List.Item>du har spørsmål om sykepenger</List.Item>
        <List.Item>
          du trenger hjelp med noe annet enn oppfølging på jobb
        </List.Item>
      </List>
      <LinkCard className="mt-2">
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
    </Box>
  );
};

export default TrengerDuHjelpPanelSM;
