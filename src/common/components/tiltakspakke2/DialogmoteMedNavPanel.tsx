import { BodyLong, Heading } from "@navikt/ds-react";
import { MotebehovSubmitButton } from "@/common/components/motebehov/MotebehovSubmitButton";
import DialogmotePanel from "@/common/components/panel/DialogmotePanel";
import type { Motebehov, MotebehovSkjemaType } from "@/types/shared/motebehov";

interface Props {
  audience: "arbeidsgiver" | "sykmeldt";
  skjemaType?: MotebehovSkjemaType;
}

const texts = {
  arbeidsgiver: {
    intro:
      "I et dialogmøte med Nav møter du, arbeidstakeren og en veileder fra Nav, eventuelt også den som sykmelder. Dere ser på oppfølgingsplanen og hva som skal til for at arbeidstakeren kan komme tilbake i jobb.",
    when: "Nav kaller inn til et dialogmøte med Nav innen arbeidstakeren har vært sykmeldt i 26 uker, med mindre møtet er åpenbart unødvendig. Du kan be om et dialogmøte med Nav når som helst, også før dialogmøte 1.",
    plan: "Send en oppdatert oppfølgingsplan til Nav senest én uke før dialogmøtet med Nav.",
  },
  sykmeldt: {
    intro:
      "I et dialogmøte med Nav møter du, lederen din og en veileder fra Nav. Hvis det er behov, kan også den som sykmelder deg være med. Dere ser på oppfølgingsplanen og hva som skal til for at du skal kunne komme tilbake i jobb.",
    when: "Nav kaller inn til et dialogmøte med Nav innen du har vært sykmeldt i 26 uker, med mindre møtet er åpenbart unødvendig. Du kan be om et dialogmøte med Nav når som helst, også før dialogmøte 1.",
    plan: "Send en oppdatert oppfølgingsplan til Nav senest én uke før dialogmøtet med Nav.",
  },
} as const;

const DialogmoteMedNavPanel = ({ audience, skjemaType }: Props) => {
  const audienceTexts = texts[audience];

  return (
    <DialogmotePanel title="Dialogmøte med Nav">
      <BodyLong>{audienceTexts.intro}</BodyLong>
      <Heading size="small" level="3">
        Når er det dialogmøte med Nav?
      </Heading>
      <BodyLong>{audienceTexts.when}</BodyLong>
      <BodyLong>{audienceTexts.plan}</BodyLong>
      {skjemaType && (
        <MotebehovSubmitButton
          skjemaType={skjemaType}
          description="Du svarer på noen spørsmål før du sender. Nav vurderer behovet og tar kontakt."
        >
          Gå til skjemaet for å be om dialogmøte med Nav
        </MotebehovSubmitButton>
      )}
    </DialogmotePanel>
  );
};

export const getDialogmoteMedNavSkjemaType = (
  motebehov?: Motebehov,
): MotebehovSkjemaType | undefined =>
  motebehov?.skjemaType === "MELD_BEHOV" && !motebehov.svar
    ? motebehov.skjemaType
    : undefined;

export default DialogmoteMedNavPanel;
