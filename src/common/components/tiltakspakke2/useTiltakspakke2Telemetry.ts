import type { UseQueryResult } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  type Tiltakspakke2Flate,
  trackTiltakspakke2,
} from "@/observability/tiltakspakke2Telemetry";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import { isTiltakspakke2Preview } from "./isTiltakspakke2Preview";

/**
 * Locks the data from the first settled request of a page mount, so the view,
 * the rendered variant and the sent request all use the same group. A cached
 * group can be replaced by the refetch on mount, and a later refetch can change
 * the group. The group is absent while the feature is off, so nothing is
 * reported then.
 */
export const useTiltakspakke2Telemetry = (
  flate: Tiltakspakke2Flate,
  {
    data,
    isFetching,
    isPending,
  }: Pick<UseQueryResult<DialogmoteData>, "data" | "isFetching" | "isPending">,
) => {
  const requestSettled = !isFetching && !isPending;
  const [settledVisit, setSettledVisit] = useState<
    { data?: DialogmoteData } | undefined
  >(() => (requestSettled ? { data } : undefined));
  if (settledVisit === undefined && requestSettled) setSettledVisit({ data });

  const gruppe = settledVisit?.data?.tiltakspakke2Gruppe;
  const variant = isTiltakspakke2Preview(settledVisit?.data)
    ? "tiltak"
    : "standard";
  const viewReported = useRef(false);

  useEffect(() => {
    if (viewReported.current || gruppe === undefined) return;
    viewReported.current = true;
    trackTiltakspakke2({ hendelse: "vist", flate, gruppe, variant });
  }, [flate, gruppe, variant]);

  return {
    settled: settledVisit !== undefined,
    variant,
    trackSendt: () => {
      if (gruppe === undefined) return;
      trackTiltakspakke2({ hendelse: "sendt", flate, gruppe, variant });
    },
  };
};
