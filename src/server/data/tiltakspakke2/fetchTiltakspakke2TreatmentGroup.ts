import { logger } from "@navikt/next-logger";
import type { NextApiRequest } from "next";
import { z } from "zod";
import { isAbortError } from "@/common/api/fetch/errors";
import { TokenXTargetApi } from "@/server/auth/tokenXExchange";
import { LoggedUpstreamError } from "@/server/observability/LoggedUpstreamError";
import {
  logResponseSchemaFailure,
  logUpstreamRequestFailure,
  RuntimeOperation,
} from "@/server/observability/runtimeErrorContract";
import { tokenXFetchPost } from "@/server/tokenXFetch/tokenXFetchPost";
import serverEnv, { isMockBackend } from "@/server/utils/serverEnv";

const TILTAKSPAKKE_2_ID = "DIALOGMOTE_TILTAKSPAKKE_2";
const FLAGGSKIPET_TIMEOUT_MS = 3000;
const assessmentResponseSchema = z.array(
  z.object({
    tiltakspakkeId: z.string(),
    virksomheter: z.array(
      z.object({
        orgnummer: z.string().regex(/^\d{9}$/),
        deltakelse: z.enum([
          "TILTAKSGRUPPE",
          "KONTROLLGRUPPE",
          "UTENFOR_SCOPE",
        ]),
      }),
    ),
  }),
);

type AssessmentResponse = z.infer<typeof assessmentResponseSchema>;

const isTreatmentGroup = (
  assessments: AssessmentResponse,
  orgnummer?: string,
): boolean =>
  assessments.some(
    ({ tiltakspakkeId, virksomheter }) =>
      tiltakspakkeId === TILTAKSPAKKE_2_ID &&
      virksomheter.some(
        (virksomhet) =>
          virksomhet.deltakelse === "TILTAKSGRUPPE" &&
          (orgnummer === undefined || virksomhet.orgnummer === orgnummer),
      ),
  );

const getAssessment = async (
  req: NextApiRequest,
  endpoint: string,
  data?: { orgnumre: string[] },
): Promise<AssessmentResponse> => {
  const response: unknown = await tokenXFetchPost({
    req,
    targetApi: TokenXTargetApi.FLAGGSKIPET,
    operation: RuntimeOperation.TILTAKSPAKKE_2_ASSESSMENT_FETCH,
    endpoint,
    data,
    signal: AbortSignal.timeout(FLAGGSKIPET_TIMEOUT_MS),
    redirect: "error",
  });
  const parsed = assessmentResponseSchema.safeParse(response);
  if (!parsed.success) {
    logResponseSchemaFailure({
      operation: RuntimeOperation.TILTAKSPAKKE_2_ASSESSMENT_FETCH,
      targetApi: TokenXTargetApi.FLAGGSKIPET,
      method: "POST",
      validationError: parsed.error,
    });
    throw new LoggedUpstreamError(
      500,
      "Flaggskipet response did not match expected schema",
    );
  }
  return parsed.data;
};

const isFeatureEnabled = (): boolean =>
  serverEnv.TILTAKSPAKKE_2_ENABLED === "true";

const getFlaggskipetBaseUrl = (): string | undefined => {
  const host = serverEnv.FLAGGSKIPET_HOST;
  const clientId = serverEnv.FLAGGSKIPET_CLIENT_ID;
  if (!host || !clientId) {
    logger.warn(
      "Skipping Flaggskipet assessment due to incomplete configuration",
    );
    return undefined;
  }

  try {
    const url = new URL(host);
    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      throw new Error("Invalid Flaggskipet host");
    }
    return url.origin;
  } catch {
    logger.warn("Skipping Flaggskipet assessment due to invalid configuration");
    return undefined;
  }
};

const fetchTreatmentGroup = async (
  req: NextApiRequest,
  endpoint: string,
  orgnummer?: string,
  data?: { orgnumre: string[] },
): Promise<boolean> => {
  try {
    return isTreatmentGroup(
      await getAssessment(req, endpoint, data),
      orgnummer,
    );
  } catch (error) {
    if (error instanceof LoggedUpstreamError) {
      return false;
    }
    if (isAbortError(error)) {
      logUpstreamRequestFailure({
        operation: RuntimeOperation.TILTAKSPAKKE_2_ASSESSMENT_FETCH,
        targetApi: TokenXTargetApi.FLAGGSKIPET,
        method: "POST",
        error,
      });
      return false;
    }
    throw error;
  }
};

export const fetchTiltakspakke2TreatmentGroupForEmployer = async (
  req: NextApiRequest,
  orgnummer: string,
): Promise<boolean> => {
  if (isMockBackend) return true;
  if (!isFeatureEnabled()) return false;
  const baseUrl = getFlaggskipetBaseUrl();
  if (!baseUrl) return false;
  if (!/^\d{9}$/.test(orgnummer)) {
    logger.warn(
      "Skipping Flaggskipet assessment due to invalid employer orgnummer",
    );
    return false;
  }

  return fetchTreatmentGroup(
    req,
    `${baseUrl}/api/v1/tiltakspakker/vurdering`,
    orgnummer,
    { orgnumre: [orgnummer] },
  );
};

export const fetchTiltakspakke2TreatmentGroupForPerson = async (
  req: NextApiRequest,
): Promise<boolean> => {
  if (isMockBackend) return true;
  if (!isFeatureEnabled()) return false;
  const baseUrl = getFlaggskipetBaseUrl();
  if (!baseUrl) return false;

  return fetchTreatmentGroup(
    req,
    `${baseUrl}/api/v1/tiltakspakker/vurdering/person`,
  );
};
