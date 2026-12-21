import { LinkCard, VStack } from "@navikt/ds-react";
import NextLink from "next/link";
import { Events } from "@/common/analytics/events";
import { useReferatPath } from "@/common/hooks/routeHooks";
import { useAnalytics } from "@/common/hooks/useAnalytics";
import { getLongDateFormat } from "@/common/utils/dateUtils";
import type { Referat } from "@/types/shared/brev";

interface Props {
  referater: Referat[];
}

const ReferatListe = ({ referater }: Props) => {
  const referatPath = useReferatPath();
  const { trackEvent } = useAnalytics();

  return (
    <VStack as="ul" gap="space-8">
      {referater.map((referat, index) => (
        <li key={referat.uuid}>
          <LinkCard size="small" arrowPosition="center">
            <LinkCard.Title>
              <LinkCard.Anchor asChild>
                <NextLink
                  href={`${referatPath}/${referat.uuid}`}
                  onClick={() =>
                    trackEvent(
                      index === 0
                        ? Events.AktivtReferat
                        : Events.TidligereReferat,
                    )
                  }
                >
                  Referat fra møte {getLongDateFormat(referat.tid)}
                </NextLink>
              </LinkCard.Anchor>
            </LinkCard.Title>
            {referat.endring && (
              <LinkCard.Description>
                Endret {getLongDateFormat(referat.createdAt)}
              </LinkCard.Description>
            )}
          </LinkCard>
        </li>
      ))}
    </VStack>
  );
};

export default ReferatListe;
