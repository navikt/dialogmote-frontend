import { BodyLong, BodyShort, Heading } from "@navikt/ds-react";
import { MotebehovSubmitButton } from "@/common/components/motebehov/MotebehovSubmitButton";
import DialogmotePanel, {
  type DialogmotePanelVariant,
} from "@/common/components/panel/DialogmotePanel";
import type { MotebehovSkjemaType } from "@/types/shared/motebehov";

interface Props {
  skjemaType?: MotebehovSkjemaType;
  variant?: DialogmotePanelVariant;
}

const DialogmoteMedNavPanelAG = ({ skjemaType, variant }: Props) => {
  return (
    <DialogmotePanel
      title="Dialogmøter med Nav"
      variant={variant}
      icon={
        variant === "section" ? (
          <BodyShort as="span" size="large" weight="semibold">
            2
          </BodyShort>
        ) : undefined
      }
      meta={
        variant === "section"
          ? "Med arbeidstakeren og Nav, før 26 uker"
          : undefined
      }
    >
      <BodyLong>
        Dialogmøte med Nav er et møte mellom deg, arbeidstakeren, en
        Nav-veileder og eventuelt sykmelder for å finne ut hva som skal til for
        at arbeidstakeren din kommer tilbake i arbeid.
      </BodyLong>
      <Heading
        size={variant === "section" ? "xsmall" : "small"}
        level={variant === "section" ? "4" : "3"}
      >
        Når er det første dialogmøte med Nav?
      </Heading>
      <BodyLong>
        Nav kaller inn til et dialogmøte før arbeidstakeren har vært sykmeldt i
        26 uker, med mindre det er åpenbart unødvendig. Det er også mulig å be
        om et møte med Nav tidligere, dersom det er et behov.
      </BodyLong>
      <BodyLong>
        Husk å sende en oppdatert oppfølgingsplan til Nav senest én uke før
        dialogmøtet med Nav.
      </BodyLong>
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

export default DialogmoteMedNavPanelAG;
