import {
  CalendarIcon,
  ClockIcon,
  LocationPinIcon,
  VideoIcon,
} from "@navikt/aksel-icons";
import { BodyShort, Button, InfoCard, LocalAlert } from "@navikt/ds-react";
import NextLink from "next/link";
import { Events } from "@/common/analytics/events";
import { useLandingUrl } from "@/common/hooks/routeHooks";
import { useAnalytics } from "@/common/hooks/useAnalytics";
import { getFullDateFormat } from "@/common/utils/dateUtils";
import type { BrevType } from "@/types/client/brev";
import type { Brev } from "@/types/shared/brev";
import DittSvarPaInnkallelse from "./DittSvarPaInnkallelse";

const giBeskjed = "Gi beskjed om tid og sted passer.";
const ikkeSvart = `Du har ikke svart ennå. ${giBeskjed}`;

const getTexts = (brevType: BrevType) => {
  switch (brevType) {
    case "AVLYST":
      return {
        title: "Dialogmøtet er avlyst",
        description: "Møtet du var innkalt til, er avlyst.",
        buttonText: "Se avlysningen",
        buttonTextSvart: "Se avlysningen",
        trackingName: Events.SeAvlysning,
      };
    case "NYTT_TID_STED":
      return {
        title: "Dialogmøtet er flyttet",
        description: giBeskjed,
        buttonText: "Se endringen og svar",
        buttonTextSvart: "Se endringen",
        trackingName: Events.SeEndring,
      };
    case "ENDRET":
      return {
        title: "Dialogmøtet er endret",
        description: giBeskjed,
        buttonText: "Se endringen og svar",
        buttonTextSvart: "Se endringen",
        trackingName: Events.SeEndring,
      };
    default:
      return {
        title: "Du er innkalt til dialogmøte",
        description: giBeskjed,
        buttonText: "Se innkallingen og svar",
        buttonTextSvart: "Se innkallingen",
        trackingName: Events.SeInnkalling,
      };
  }
};

const formatMotetid = (tid: string) => {
  const dato = getFullDateFormat(tid);
  const klokkeslett = new Date(tid)
    .toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" })
    .replace(":", ".");
  return `${dato.charAt(0).toUpperCase()}${dato.slice(1)} kl. ${klokkeslett}`;
};

const Motedetaljer = ({ moteinnkalling }: { moteinnkalling: Brev }) => {
  const erVideomote = !!moteinnkalling.videoLink;
  const sted = erVideomote ? "Videomøte" : moteinnkalling.sted;

  return (
    <ul className="flex flex-col gap-2">
      <li className="flex items-center gap-2">
        <ClockIcon aria-hidden fontSize="1.5rem" />
        <BodyShort>
          <span className="sr-only">Tidspunkt: </span>
          {formatMotetid(moteinnkalling.tid)}
        </BodyShort>
      </li>
      {sted && (
        <li className="flex items-center gap-2">
          {erVideomote ? (
            <VideoIcon aria-hidden fontSize="1.5rem" />
          ) : (
            <LocationPinIcon aria-hidden fontSize="1.5rem" />
          )}
          <BodyShort>
            <span className="sr-only">Sted: </span>
            {sted}
          </BodyShort>
        </li>
      )}
    </ul>
  );
};

const Status = ({ moteinnkalling }: { moteinnkalling: Brev }) => {
  const texts = getTexts(moteinnkalling.brevType);

  if (moteinnkalling.brevType === "AVLYST") {
    return <BodyShort>{texts.description}</BodyShort>;
  }

  if (moteinnkalling.svar) {
    return <DittSvarPaInnkallelse svarType={moteinnkalling.svar.svarType} />;
  }

  if (moteinnkalling.lestDato) {
    return (
      <LocalAlert status="warning">
        <LocalAlert.Content>{ikkeSvart}</LocalAlert.Content>
      </LocalAlert>
    );
  }

  return <BodyShort>{texts.description}</BodyShort>;
};

interface Props {
  moteinnkalling?: Brev;
}

const MoteinnkallingKort = ({ moteinnkalling }: Props) => {
  const { trackEvent } = useAnalytics();
  const landingUrl = useLandingUrl();

  if (!moteinnkalling) return null;

  const texts = getTexts(moteinnkalling.brevType);
  const erAvlyst = moteinnkalling.brevType === "AVLYST";
  const harSvart = !!moteinnkalling.svar;

  return (
    <InfoCard data-color={erAvlyst ? "neutral" : "info"} className="mb-8">
      <InfoCard.Header icon={<CalendarIcon aria-hidden />}>
        <InfoCard.Title as="h2">{texts.title}</InfoCard.Title>
      </InfoCard.Header>
      <InfoCard.Content>
        <div className="flex flex-col gap-4">
          {!erAvlyst && <Motedetaljer moteinnkalling={moteinnkalling} />}
          <Status moteinnkalling={moteinnkalling} />
          <div className="w-fit">
            <NextLink href={`${landingUrl}/moteinnkalling`} passHref>
              <Button
                onClick={() => {
                  trackEvent(texts.trackingName, {
                    read: `${!!moteinnkalling.lestDato}`,
                    responded: `${harSvart}`,
                  });
                }}
              >
                {harSvart ? texts.buttonTextSvart : texts.buttonText}
              </Button>
            </NextLink>
          </div>
        </div>
      </InfoCard.Content>
    </InfoCard>
  );
};

export default MoteinnkallingKort;
