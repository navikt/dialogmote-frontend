import type { UseQueryResult } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import {
  type Tiltakspakke2Flate,
  trackTiltakspakke2,
} from "@/observability/tiltakspakke2Telemetry";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import { isTiltakspakke2Preview } from "./isTiltakspakke2Preview";

/**
 * Reports one view per page mount once a request has settled the group. A
 * cached group can be replaced by the refetch on mount, so the view waits for
 * it. The group is absent while the feature is off, so nothing is reported then.
 */
export const useTiltakspakke2Telemetry = (
  flate: Tiltakspakke2Flate,
  {
    data,
    isFetching,
  }: Pick<UseQueryResult<DialogmoteData>, "data" | "isFetching">,
) => {
  const gruppe = data?.tiltakspakke2Gruppe;
  const variant = isTiltakspakke2Preview(data) ? "tiltak" : "standard";
  const viewReported = useRef(false);

  useEffect(() => {
    if (viewReported.current || isFetching || gruppe === undefined) return;
    viewReported.current = true;
    trackTiltakspakke2({ hendelse: "vist", flate, gruppe, variant });
  }, [flate, gruppe, variant, isFetching]);

  return {
    trackSendt: () => {
      if (gruppe === undefined) return;
      trackTiltakspakke2({ hendelse: "sendt", flate, gruppe, variant });
    },
  };
};
