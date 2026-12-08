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
      "Dialogmøte med Nav er et møte mellom deg, arbeidstakeren, en Nav-veileder og eventuelt sykmelder for å finne ut hva som skal til for at arbeidstakeren din kommer tilbake i arbeid.",
    whenHeading: "Når er det første dialogmøte med Nav?",
    when: "Nav kaller inn til et dialogmøte før arbeidstakeren har vært sykmeldt i 26 uker, med mindre det er åpenbart unødvendig. Det er også mulig å be om et møte med Nav tidligere, dersom det er et behov.",
    plan: "Husk å sende en oppdatert oppfølgingsplan til Nav senest én uke før dialogmøtet med Nav.",
  },
  sykmeldt: {
    intro:
      "Dialogmøte med Nav er et møte mellom deg, lederen din, en Nav-veileder og eventuelt sykmelder for å finne ut hva som skal til for at du kommer tilbake i arbeid.",
    whenHeading: "Når er det dialogmøte med Nav?",
    when: "Nav kaller inn til et dialogmøte før du har vært sykmeldt i 26 uker, med mindre det er åpenbart unødvendig. Det er også mulig å be om et møte med Nav tidligere, dersom du (dere) ønsker det.",
    plan: undefined,
  },
} as const;

const DialogmoteMedNavPanel = ({ audience, skjemaType }: Props) => {
  const audienceTexts = texts[audience];

  return (
    <DialogmotePanel title="Dialogmøter med Nav">
      <BodyLong>{audienceTexts.intro}</BodyLong>
      <Heading size="small" level="3">
        {audienceTexts.whenHeading}
      </Heading>
      <BodyLong>{audienceTexts.when}</BodyLong>
      {audienceTexts.plan && <BodyLong>{audienceTexts.plan}</BodyLong>}
      {skjemaType && (
        <MotebehovSubmitButton
          skjemaType={skjemaType}
          description="Du må svare på noen få spørsmål som Nav vurderer før de tar kontakt."
        >
          Be om et dialogmøte med Nav (skjema)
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
