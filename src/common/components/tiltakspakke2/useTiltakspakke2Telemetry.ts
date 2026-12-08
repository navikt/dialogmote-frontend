import type { UseQueryResult } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  type Tiltakspakke2Flate,
  trackTiltakspakke2,
} from "@/observability/tiltakspakke2Telemetry";
import type { DialogmoteData } from "@/types/shared/dialogmote";
import { isTiltakspakke2Preview } from "./isTiltakspakke2Preview";

type Visit = {
  gruppe: DialogmoteData["tiltakspakke2Gruppe"];
  variant: "tiltak" | "standard";
};

const toVisit = (data: DialogmoteData | undefined): Visit => ({
  gruppe: data?.tiltakspakke2Gruppe,
  variant: isTiltakspakke2Preview(data) ? "tiltak" : "standard",
});

/**
 * Locks the group from the first finished request of a page mount, so the
 * view, the rendered variant and the sent request all use the same group. A
 * cached group can be replaced by the refetch on mount, also one paused while
 * offline, and a later refetch can change the group. The group is absent while
 * the feature is off, so nothing is reported then.
 */
export const useTiltakspakke2Telemetry = (
  flate: Tiltakspakke2Flate,
  {
    data,
    fetchStatus,
    isPending,
  }: Pick<UseQueryResult<DialogmoteData>, "data" | "fetchStatus" | "isPending">,
) => {
  const requestFinished = fetchStatus === "idle" && !isPending;
  const [visit, setVisit] = useState<Visit | undefined>(() =>
    requestFinished ? toVisit(data) : undefined,
  );
  if (visit === undefined && requestFinished) setVisit(toVisit(data));

  const gruppe = visit?.gruppe;
  const variant = visit?.variant ?? "standard";
  const viewReported = useRef(false);

  useEffect(() => {
    if (viewReported.current || gruppe === undefined) return;
    viewReported.current = true;
    trackTiltakspakke2({ hendelse: "vist", flate, gruppe, variant });
  }, [flate, gruppe, variant]);

  return {
    settled: visit !== undefined,
    variant,
    trackSendt: () => {
      if (gruppe === undefined) return;
      trackTiltakspakke2({ hendelse: "sendt", flate, gruppe, variant });
    },
  };
};
