import type { UseQueryResult } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  type Tiltakspakke2Flate,
  trackTiltakspakke2,
} from "@/observability/tiltakspakke2Telemetry";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import { isTiltakspakke2Preview } from "./isTiltakspakke2Preview";

/**
 * Reports one view per page mount once the first request of the mount has
 * settled the group. A cached group can be replaced by the refetch on mount,
 * so pages that send data wait for `settled` as well. The group is absent
 * while the feature is off, so nothing is reported then.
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
  const [settled, setSettled] = useState(requestSettled);
  if (!settled && requestSettled) setSettled(true);

  const gruppe = data?.tiltakspakke2Gruppe;
  const variant = isTiltakspakke2Preview(data) ? "tiltak" : "standard";
  const viewReported = useRef(false);

  useEffect(() => {
    if (viewReported.current || !settled || gruppe === undefined) return;
    viewReported.current = true;
    trackTiltakspakke2({ hendelse: "vist", flate, gruppe, variant });
  }, [flate, gruppe, variant, settled]);

  return {
    settled,
    trackSendt: () => {
      if (gruppe === undefined) return;
      trackTiltakspakke2({ hendelse: "sendt", flate, gruppe, variant });
    },
  };
};
