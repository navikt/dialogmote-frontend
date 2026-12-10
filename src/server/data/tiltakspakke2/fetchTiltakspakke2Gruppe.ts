import type { NextApiRequest } from "next";
import { z } from "zod";
import { isTiltakspakke2UiPreviewEnabled } from "@/common/publicEnv";
import { TokenXTargetApi } from "@/server/auth/tokenXExchange";
import { LoggedUpstreamError } from "@/server/observability/LoggedUpstreamError";
import {
  logResponseSchemaFailure,
  logUpstreamRequestFailure,
  RuntimeOperation,
} from "@/server/observability/runtimeErrorContract";
import { tokenXFetchPost } from "@/server/tokenXFetch/tokenXFetchPost";
import serverEnv, { isMockBackend } from "@/server/utils/serverEnv";
import type { Tiltakspakke2Gruppe } from "@/types/shared/tiltakspakke2";

const FLAGGSKIPET_TIMEOUT_MS = 3000;

const vurderingSchema = z.array(
  z.object({
    tiltakspakkeId: z.string(),
    virksomheter: z.array(
      z.object({
        orgnummer: z.string(),
        deltakelse: z.enum([
          "TILTAKSGRUPPE",
          "KONTROLLGRUPPE",
          "UTENFOR_SCOPE",
        ]),
      }),
    ),
  }),
);

type Vurdering = z.infer<typeof vurderingSchema>;

const logContext = {
  operation: RuntimeOperation.TILTAKSPAKKE_2_ASSESSMENT_FETCH,
  targetApi: TokenXTargetApi.FLAGGSKIPET,
  method: "POST",
} as const;

/** A person with several employers is "tiltak" if one of them is in the treatment group. */
const toGruppe = (
  vurdering: Vurdering,
  orgnummer?: string,
): Tiltakspakke2Gruppe => {
  const deltakelser = vurdering
    .filter((pakke) => pakke.tiltakspakkeId === "DIALOGMOTE_TILTAKSPAKKE_2")
    .flatMap((pakke) => pakke.virksomheter)
    .filter(
      (virksomhet) =>
        orgnummer === undefined || virksomhet.orgnummer === orgnummer,
    )
    .map((virksomhet) => virksomhet.deltakelse);

  if (deltakelser.includes("TILTAKSGRUPPE")) return "tiltak";
  if (deltakelser.includes("KONTROLLGRUPPE")) return "kontroll";
  if (deltakelser.includes("UTENFOR_SCOPE")) return "utenfor_scope";
  return "ukjent";
};

/** The lookup is optional: any failure gives "ukjent" instead of failing the page. */
const lookUpGruppe = async (
  req: NextApiRequest,
  path: string,
  orgnummer?: string,
): Promise<Tiltakspakke2Gruppe> => {
  try {
    const response = await tokenXFetchPost<unknown>({
      req,
      targetApi: TokenXTargetApi.FLAGGSKIPET,
      operation: RuntimeOperation.TILTAKSPAKKE_2_ASSESSMENT_FETCH,
      endpoint: `${serverEnv.FLAGGSKIPET_HOST}${path}`,
      data: orgnummer === undefined ? undefined : { orgnumre: [orgnummer] },
      signal: AbortSignal.timeout(FLAGGSKIPET_TIMEOUT_MS),
    });

    const vurdering = vurderingSchema.safeParse(response);
    if (!vurdering.success) {
      logResponseSchemaFailure({
        ...logContext,
        validationError: vurdering.error,
      });
      return "ukjent";
    }
    return toGruppe(vurdering.data, orgnummer);
  } catch (error) {
    // tokenXFetchPost and the token exchange have already logged their own errors.
    if (!(error instanceof LoggedUpstreamError)) {
      logUpstreamRequestFailure({ ...logContext, error });
    }
    return "ukjent";
  }
};

/**
 * Returns undefined when the lookup is off, so no group is shown or measured.
 * Until the new content is turned on, Flaggskipet is called without waiting
 * for the answer. This is how prod runs before launch.
 */
const fetchTiltakspakke2Gruppe = async (
  req: NextApiRequest,
  path: string,
  orgnummer?: string,
): Promise<Tiltakspakke2Gruppe | undefined> => {
  if (serverEnv.TILTAKSPAKKE_2_ENABLED !== "true") return undefined;
  if (isMockBackend) {
    return isTiltakspakke2UiPreviewEnabled() ? "tiltak" : undefined;
  }

  if (!isTiltakspakke2UiPreviewEnabled()) {
    void lookUpGruppe(req, path, orgnummer);
    return undefined;
  }
  return lookUpGruppe(req, path, orgnummer);
};

export const fetchTiltakspakke2GruppeAG = (
  req: NextApiRequest,
  orgnummer: string,
) =>
  fetchTiltakspakke2Gruppe(req, "/api/v1/tiltakspakker/vurdering", orgnummer);

export const fetchTiltakspakke2GruppeSM = (req: NextApiRequest) =>
  fetchTiltakspakke2Gruppe(req, "/api/v1/tiltakspakker/vurdering/person");
