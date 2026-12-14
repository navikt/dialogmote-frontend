import { useEffect, useRef } from "react";
import {
  type Tiltakspakke2Flate,
  trackTiltakspakke2,
} from "@/observability/tiltakspakke2Telemetry";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import { isInTiltaksgruppe } from "./isInTiltaksgruppe";

/**
 * Reports one view per page mount once the group is known. A hidden package has
 * no group, so it does not produce Tiltakspakke 2 telemetry.
 */
export const useTiltakspakke2Telemetry = (
  flate: Tiltakspakke2Flate,
  data?: DialogmoteData,
) => {
  const gruppe = data?.tiltakspakke2Gruppe;
  const variant = isInTiltaksgruppe(data) ? "tiltak" : "standard";
  const viewReported = useRef(false);

  useEffect(() => {
    if (viewReported.current || gruppe === undefined) return;
    viewReported.current = true;
    trackTiltakspakke2({ hendelse: "vist", flate, gruppe, variant });
  }, [flate, gruppe, variant]);

  return {
    trackSendt: () => {
      if (gruppe === undefined) return;
      trackTiltakspakke2({ hendelse: "sendt", flate, gruppe, variant });
    },
  };
};
