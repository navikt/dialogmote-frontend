import { BodyLong, InlineMessage } from "@navikt/ds-react";

const kortTekst =
  "Referatene er tilgjengelige i fire måneder etter siste sykmelding er over. Last dem ned som PDF hvis du vil beholde dem lenger.";

const tekst =
  "For deg som er arbeidsgiver, vil referat være tilgjengelig i fire måneder etter at den siste sykmeldingen er over. Du kan laste referatet ned som en PDF hvis du ønsker å beholde det lenger.";

const InfoTilArbeidsgiver = ({ kompakt }: { kompakt?: boolean }) => {
  if (kompakt) {
    return (
      <InlineMessage status="info" size="small">
        {kortTekst}
      </InlineMessage>
    );
  }

  return <BodyLong>{tekst}</BodyLong>;
};

export default InfoTilArbeidsgiver;
