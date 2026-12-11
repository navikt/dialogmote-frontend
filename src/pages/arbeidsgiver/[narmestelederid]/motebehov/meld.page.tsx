import { BodyLong, BodyShort, Skeleton } from "@navikt/ds-react";
import type { ReactElement } from "react";
import { useDialogmoteDataAG } from "@/common/api/queries/arbeidsgiver/dialogmoteDataQueryAG";
import { useSvarPaMotebehovAG } from "@/common/api/queries/arbeidsgiver/motebehovQueriesAG";
import MeldBehovForm from "@/common/components/motebehov/MeldBehovForm";
import { ArbeidsgiverMeldBehovGuidePanel } from "@/common/components/motebehov/SvarOgMeldBehovGuidePanels";
import ArbeidsgiverSide from "@/common/components/page/ArbeidsgiverSide";
import { isInTiltaksgruppe } from "@/common/components/tiltakspakke2/isInTiltaksgruppe";
import MeldBehovIntroAG from "@/common/components/tiltakspakke2/MeldBehovIntroAG";
import { useTiltakspakke2Telemetry } from "@/common/components/tiltakspakke2/useTiltakspakke2Telemetry";
import { commonTexts } from "@/common/constants/commonTexts";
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
    begrunnelseDescription: `Hva ønsker du å ta opp i møtet? Hva tenker du at Nav kan bistå med? ${commonTexts.noSensitiveInfo}`,
  },
  tiltakspakke2FormLabels: {
    begrunnelseLabel: "Hvorfor ønsker du et dialogmøte med Nav? (Må fylles ut)",
    begrunnelseDescription:
      "Beskriv kort hva du vil ta opp i møtet og hva du ønsker at Nav bidrar med? Ikke skriv sensitiv informasjon, for eksempel opplysninger om helse.",
  },
};

const MeldBehov = (): ReactElement => {
  const dialogmoteData = useDialogmoteDataAG();
  const { trackSendt } = useTiltakspakke2Telemetry(
    "meld_behov_arbeidsgiver",
    dialogmoteData.data,
  );
  const { mutate, isPending } = useSvarPaMotebehovAG({ onSaved: trackSendt });

  const submitSvar = (motebehovSvar: MotebehovSvarRequest) => {
    mutate(motebehovSvar);
  };

  if (dialogmoteData.isLoading) {
    return (
      <ArbeidsgiverSide title={texts.title}>
        <Skeleton variant="rectangle" width="100%" height="24rem" />
      </ArbeidsgiverSide>
    );
  }

  const showTiltakspakke2 = isInTiltaksgruppe(dialogmoteData.data);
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
