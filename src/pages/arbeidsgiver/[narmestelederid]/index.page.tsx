import { BodyLong, Skeleton } from "@navikt/ds-react";
import type { UseQueryResult } from "@tanstack/react-query";
import type { NextPage } from "next";
import { useDialogmoteDataAG } from "@/common/api/queries/arbeidsgiver/dialogmoteDataQueryAG";
import { MotebehovPanelAG } from "@/common/components/motebehov/panel/MotebehovPanelAG";
import MoteinnkallingPanel from "@/common/components/moteinnkalling/MoteinnkallingPanel";
import ArbeidsgiverSide from "@/common/components/page/ArbeidsgiverSide";
import PersonvernInfo from "@/common/components/personvern/PersonvernInfo";
import InfoTilArbeidsgiver from "@/common/components/referat/InfoTilArbeidsgiver";
import ReferaterPanel from "@/common/components/referat/ReferaterPanel";
import Dialogmote1PanelAG from "@/common/components/tiltakspakke2/Dialogmote1PanelAG";
import DialogmoteMedNavPanelAG from "@/common/components/tiltakspakke2/DialogmoteMedNavPanelAG";
import { getDialogmoteMedNavSkjemaType } from "@/common/components/tiltakspakke2/getDialogmoteMedNavSkjemaType";
import { isInTiltaksgruppe } from "@/common/components/tiltakspakke2/isInTiltaksgruppe";
import { useTiltakspakke2Telemetry } from "@/common/components/tiltakspakke2/useTiltakspakke2Telemetry";
import VideoPanel from "@/common/components/video/VideoPanel";
import type { DialogmoteData } from "@/types/shared/dialogmote";

const texts = {
  title: "Dialogmøter",
  infoOmDialogmoter:
    "I et dialogmøte går vi gjennom situasjonen og planlegger veien videre. De som deltar, er du, arbeidstakeren og en veileder fra Nav-kontoret, eventuelt også den som sykmelder arbeidstakeren.",
  tiltakspakke2Intro:
    "Det første møtet er du som arbeidsgiver ansvarlig for, men senere i forløpet er det Nav som kaller inn til møtene dersom det er behov.",
};

interface Props {
  dialogmoteData: UseQueryResult<DialogmoteData>;
}

const Content = ({ dialogmoteData }: Props) => {
  if (dialogmoteData.isLoading) {
    return (
      <Skeleton
        className="mb-8"
        variant="rectangle"
        width="100%"
        height="14rem"
      />
    );
  }

  const showTiltakspakke2 = isInTiltaksgruppe(dialogmoteData.data);
  const skjemaType = getDialogmoteMedNavSkjemaType(
    dialogmoteData.data?.motebehov,
  );

  if (!showTiltakspakke2) {
    return (
      <>
        <MotebehovPanelAG motebehov={dialogmoteData.data?.motebehov} />
        <MoteinnkallingPanel
          moteinnkalling={dialogmoteData.data?.moteinnkalling}
        />
        <ReferaterPanel referater={dialogmoteData.data?.referater}>
          <InfoTilArbeidsgiver />
        </ReferaterPanel>
      </>
    );
  }

  return (
    <>
      <MoteinnkallingPanel
        moteinnkalling={dialogmoteData.data?.moteinnkalling}
      />
      {!skjemaType && (
        <MotebehovPanelAG motebehov={dialogmoteData.data?.motebehov} />
      )}
      <ReferaterPanel referater={dialogmoteData.data?.referater}>
        <InfoTilArbeidsgiver />
      </ReferaterPanel>

      <BodyLong size="large" className="mb-6">
        {texts.tiltakspakke2Intro}
      </BodyLong>
      <Dialogmote1PanelAG />
      <DialogmoteMedNavPanelAG skjemaType={skjemaType} />
    </>
  );
};

const Home: NextPage = () => {
  const dialogmoteData = useDialogmoteDataAG();
  useTiltakspakke2Telemetry("oversikt_arbeidsgiver", dialogmoteData.data);

  return (
    <ArbeidsgiverSide title={texts.title}>
      <Content dialogmoteData={dialogmoteData} />
      {!isInTiltaksgruppe(dialogmoteData.data) && <VideoPanel />}
      <PersonvernInfo />
    </ArbeidsgiverSide>
  );
};

export default Home;
