import { useEffect, useRef } from "react";
import {
  type Tiltakspakke2Flate,
  trackTiltakspakke2,
} from "@/observability/tiltakspakke2Telemetry";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import { isTiltakspakke2Preview } from "./isTiltakspakke2Preview";

/**
 * Reports one view per page mount once the group is known. The group is absent
 * while the feature is off, so nothing is reported then.
 */
export const useTiltakspakke2Telemetry = (
  flate: Tiltakspakke2Flate,
  data?: DialogmoteData,
) => {
  const gruppe = data?.tiltakspakke2Gruppe;
  const variant = isTiltakspakke2Preview(data) ? "tiltak" : "standard";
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
