import { BodyLong, BodyShort, Skeleton } from "@navikt/ds-react";
import type { ReactElement } from "react";
import { useDialogmoteDataAG } from "@/common/api/queries/arbeidsgiver/dialogmoteDataQueryAG";
import { useSvarPaMotebehovAG } from "@/common/api/queries/arbeidsgiver/motebehovQueriesAG";
import MeldBehovForm from "@/common/components/motebehov/MeldBehovForm";
import { ArbeidsgiverMeldBehovGuidePanel } from "@/common/components/motebehov/SvarOgMeldBehovGuidePanels";
import ArbeidsgiverSide from "@/common/components/page/ArbeidsgiverSide";
import { isTiltakspakke2Preview } from "@/common/components/tiltakspakke2/isTiltakspakke2Preview";
import MeldBehovIntroAG from "@/common/components/tiltakspakke2/MeldBehovIntroAG";
import { useTiltakspakke2Telemetry } from "@/common/components/tiltakspakke2/useTiltakspakke2Telemetry";
import { isTiltakspakke2UiPreviewEnabled } from "@/common/publicEnv";
import type { MotebehovSvarRequest } from "@/types/shared/motebehov";
import {
  arbeidsgiverLesMerLenkerSentence,
  commonTextsForAGSvarAndMeld,
} from "./svar.page";

const texts = {
  title: "Be om dialogmøte med Nav",
  topBodyText:
    "Som arbeidsgiver kan du når som helst i sykefraværsperioden be om et dialogmøte med Nav og den sykemeldte. Det gjør du ved å fylle ut og sende inn skjemaet nedenfor.",
  formLabels: {
    begrunnelseLabel: "Hvorfor ønsker du et dialogmøte? (Må fylles ut)",
    begrunnelseDescription:
      "Hva ønsker du å ta opp i møtet? Hva tenker du at Nav kan bistå med?",
  },
  tiltakspakke2FormLabels: {
    begrunnelseLabel: "Hvorfor ønsker du et dialogmøte med Nav? (Må fylles ut)",
    begrunnelseDescription:
      "Beskriv kort hva du vil ta opp i møtet og hva du ønsker at Nav bidrar med.",
  },
};

const MeldBehov = (): ReactElement => {
  const { mutateAsync, isPending } = useSvarPaMotebehovAG();
  const dialogmoteData = useDialogmoteDataAG();
  const { trackSendt } = useTiltakspakke2Telemetry(
    "meld_behov_arbeidsgiver",
    dialogmoteData.data,
  );

  const submitSvar = (motebehovSvar: MotebehovSvarRequest) => {
    // mutateAsync settles even after the success handler navigates away.
    // useSvarPaMotebehovAG shows the error toast on failure.
    mutateAsync(motebehovSvar).then(trackSendt, () => undefined);
  };

  if (isTiltakspakke2UiPreviewEnabled() && dialogmoteData.isLoading) {
    return (
      <ArbeidsgiverSide title={texts.title}>
        <Skeleton variant="rectangle" width="100%" height="24rem" />
      </ArbeidsgiverSide>
    );
  }

  const showTiltakspakke2 = isTiltakspakke2Preview(dialogmoteData.data);
  const begrunnelseLabels = showTiltakspakke2
    ? texts.tiltakspakke2FormLabels
    : texts.formLabels;

  return (
    <ArbeidsgiverSide title={texts.title}>
      {showTiltakspakke2 ? (
        <MeldBehovIntroAG />
      ) : (
        <>
          <BodyLong size="large" className="mb-6">
            {texts.topBodyText}
          </BodyLong>

          <BodyShort className="mb-6">
            {arbeidsgiverLesMerLenkerSentence}
          </BodyShort>

          <ArbeidsgiverMeldBehovGuidePanel />
        </>
      )}

      <MeldBehovForm
        formLabels={{
          begrunnelseLabel: begrunnelseLabels.begrunnelseLabel,
          begrunnelseDescription: begrunnelseLabels.begrunnelseDescription,
          checkboxOnskerBehandlerLabel:
            commonTextsForAGSvarAndMeld.formLabels
              .checkboxOnskerBehandlerMedLabel,
          checkboxHarBehovForTolkLabel:
            commonTextsForAGSvarAndMeld.formLabels.checkboxBehovForTolkLabel,
          hvaSlagsTolkLabel:
            commonTextsForAGSvarAndMeld.formLabels.hvaSlagsTolkLabel,
        }}
        isSubmitting={isPending}
        onSubmitForm={submitSvar}
        formIdentifier={"motebehov-arbeidsgiver-meld"}
      />
    </ArbeidsgiverSide>
  );
};

export default MeldBehov;
