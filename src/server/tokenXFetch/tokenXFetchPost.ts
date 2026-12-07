import type { NextApiRequest } from "next";
import { post } from "@/common/api/fetch";
import { isAbortError } from "@/common/api/fetch/errors";
import { HttpError } from "@/common/utils/errors/HttpError";
import { validateAndGetIdportenToken } from "@/server/auth/idporten/idportenToken";
import {
  exchangeIdPortenTokenForTokenXOboToken,
  type TokenXTargetApi,
} from "@/server/auth/tokenXExchange";
import { LoggedUpstreamError } from "@/server/observability/LoggedUpstreamError";
import {
  logUpstreamRequestFailure,
  type RuntimeOperation,
} from "@/server/observability/runtimeErrorContract";

type TokenXFetchPostBaseArgs = {
  req: NextApiRequest;
  targetApi: TokenXTargetApi;
  operation: RuntimeOperation;
  endpoint: string;
  data?: unknown;
  personIdent?: string;
  orgnummer?: string;
  signal?: AbortSignal;
  redirect?: RequestRedirect;
};

const runWithAbortSignal = <Result>(
  signal: AbortSignal | undefined,
  operation: () => Promise<Result>,
): Promise<Result> => {
  if (!signal) return operation();
  if (signal.aborted) return Promise.reject(signal.reason);

  return new Promise<Result>((resolve, reject) => {
    const cleanup = () => signal.removeEventListener("abort", onAbort);
    const onAbort = () => {
      cleanup();
      reject(signal.reason);
    };

    signal.addEventListener("abort", onAbort, { once: true });

    let result: Promise<Result>;
    try {
      result = operation();
    } catch (error) {
      cleanup();
      reject(error);
      return;
    }

    result.then(
      (value) => {
        cleanup();
        resolve(value);
      },
      (error: unknown) => {
        cleanup();
        reject(error);
      },
    );

    if (signal.aborted) onAbort();
  });
};

export function tokenXFetchPost<ResponseData>(
  args: TokenXFetchPostBaseArgs & { responseType?: "json" },
): Promise<ResponseData>;
export function tokenXFetchPost(
  args: TokenXFetchPostBaseArgs & { responseType: "arraybuffer" },
): Promise<Uint8Array>;
export async function tokenXFetchPost<ResponseData>({
  req,
  targetApi,
  operation,
  endpoint,
  data,
  responseType,
  personIdent,
  orgnummer,
  signal,
  redirect,
}: TokenXFetchPostBaseArgs & {
  responseType?: "json" | "arraybuffer";
}): Promise<ResponseData | Uint8Array> {
  const idPortenToken = await runWithAbortSignal(signal, () =>
    validateAndGetIdportenToken(req),
  );
  const oboToken = await runWithAbortSignal(signal, () =>
    exchangeIdPortenTokenForTokenXOboToken(idPortenToken, targetApi),
  );

  try {
    return await post(endpoint, data, {
      accessToken: oboToken,
      responseType,
      personIdent,
      orgnummer,
      signal,
      redirect,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    logUpstreamRequestFailure({
      operation,
      targetApi,
      method: "POST",
      error,
    });
    throw new LoggedUpstreamError(
      error instanceof HttpError ? error.code : 500,
    );
  }
}
