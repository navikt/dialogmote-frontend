import { BodyLong, Box, Heading, Skeleton, VStack } from "@navikt/ds-react";
import type { UseQueryResult } from "@tanstack/react-query";
import type { NextPage } from "next";
import { useDialogmoteDataSM } from "@/common/api/queries/sykmeldt/dialogmoteDataQuerySM";
import { KontaktOssLink } from "@/common/components/kontaktoss/KontaktOssLink";
import { MotebehovPanelSM } from "@/common/components/motebehov/panel/MotebehovPanelSM";
import MoteinnkallingKort from "@/common/components/moteinnkalling/MoteinnkallingKort";
import MoteinnkallingPanel from "@/common/components/moteinnkalling/MoteinnkallingPanel";
import { SykmeldtSide } from "@/common/components/page/SykmeldtSide";
import ReferaterPanel from "@/common/components/referat/ReferaterPanel";
import Dialogmote1PanelSM from "@/common/components/tiltakspakke2/Dialogmote1PanelSM";
import DialogmoteMedNavPanelSM from "@/common/components/tiltakspakke2/DialogmoteMedNavPanelSM";
import { getDialogmoteMedNavSkjemaType } from "@/common/components/tiltakspakke2/getDialogmoteMedNavSkjemaType";
import { isInTiltaksgruppe } from "@/common/components/tiltakspakke2/isInTiltaksgruppe";
import TrengerDuHjelpPanelSM from "@/common/components/tiltakspakke2/TrengerDuHjelpPanelSM";
import { useTiltakspakke2Telemetry } from "@/common/components/tiltakspakke2/useTiltakspakke2Telemetry";
import UxSignalsPanel from "@/common/components/ux-signals-panel/ux-signals-panel";
import InfoOmDialogmote from "@/common/components/veileder/InfoOmDialogmoter";
import VeilederGuidePanel from "@/common/components/veileder/VeilederGuidePanel";
import type { DialogmoteData } from "@/types/shared/dialogmote";

const texts = {
  title: "Dialogmøter",
  text1:
    "Ønsker du å snakke med Nav om sykepenger eller noe annet enn det vi skal snakke om i et dialogmøte, kan du ",
  text2: "kontakte oss på andre måter.",
  omDialogmoter: "Om dialogmøter",
  tiltakspakke2Intro:
    "Det første dialogmøtet har du med lederen din. Senere i forløpet er det dialogmøte med Nav.",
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
        <MotebehovPanelSM motebehov={dialogmoteData.data?.motebehov} />
        <MoteinnkallingPanel
          moteinnkalling={dialogmoteData.data?.moteinnkalling}
        />
        <ReferaterPanel referater={dialogmoteData.data?.referater} />
      </>
    );
  }

  return (
    <>
      <MoteinnkallingKort
        moteinnkalling={dialogmoteData.data?.moteinnkalling}
      />
      {!skjemaType && (
        <MotebehovPanelSM motebehov={dialogmoteData.data?.motebehov} />
      )}
      <ReferaterPanel
        referater={dialogmoteData.data?.referater}
        variant="section"
      />

      <VStack as="section" marginBlock="space-16 space-32">
        <Heading size="large" level="2" spacing>
          {texts.omDialogmoter}
        </Heading>
        <BodyLong size="large" spacing>
          {texts.tiltakspakke2Intro}
        </BodyLong>
        <Dialogmote1PanelSM variant="section" />
        <Box
          borderWidth="1 0 0 0"
          borderColor="neutral-subtle"
          paddingBlock="space-40 space-0"
        >
          <DialogmoteMedNavPanelSM skjemaType={skjemaType} variant="section" />
        </Box>
      </VStack>

      <TrengerDuHjelpPanelSM />
    </>
  );
};

const Home: NextPage = () => {
  const dialogmoteData = useDialogmoteDataSM();
  useTiltakspakke2Telemetry("oversikt_sykmeldt", dialogmoteData.data);

  return (
    <SykmeldtSide title={texts.title}>
      <Content dialogmoteData={dialogmoteData} />

      {/* For booking interviews July 2025 */}
      <UxSignalsPanel />

      {!isInTiltaksgruppe(dialogmoteData.data) && (
        <VeilederGuidePanel>
          <InfoOmDialogmote>
            <BodyLong spacing>
              {texts.text1}
              <KontaktOssLink linkText={texts.text2} />
            </BodyLong>
          </InfoOmDialogmote>
        </VeilederGuidePanel>
      )}
    </SykmeldtSide>
  );
};

export default Home;
