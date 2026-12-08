import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import handler from "./index.api";

const mocks = vi.hoisted(() => ({
  exchange: vi.fn(),
  fetchConcurrentDataSM: vi.fn(),
  mapDialogmoteDataSM: vi.fn(),
  post: vi.fn(),
  validate: vi.fn(),
}));

vi.mock("@navikt/oasis", () => ({
  requestTokenxOboToken: mocks.exchange,
}));
vi.mock("@/common/api/fetch", () => ({
  post: mocks.post,
}));
vi.mock("@/server/auth/idporten/idportenToken", () => ({
  validateAndGetIdportenToken: mocks.validate,
}));
vi.mock("@/server/data/sykmeldt/fetchConcurrentDataSM", () => ({
  fetchConcurrentDataSM: mocks.fetchConcurrentDataSM,
}));
vi.mock("@/server/data/sykmeldt/mapDialogmoteDataSM", () => ({
  mapDialogmoteDataSM: mocks.mapDialogmoteDataSM,
}));
vi.mock("@/server/utils/serverEnv", () => ({
  default: {
    FLAGGSKIPET_HOST: "http://flaggskipet",
    FLAGGSKIPET_CLIENT_ID: "flaggskipet-client",
    TILTAKSPAKKE_2_ENABLED: "true",
  },
  isMockBackend: false,
}));

const req = {} as NextApiRequest;

const response = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res;
};

describe("sykmeldt Tiltakspakke 2 API", () => {
  beforeEach(() => {
    mocks.exchange.mockReset().mockImplementation(() => new Promise(() => {}));
    mocks.fetchConcurrentDataSM.mockReset().mockResolvedValue({
      motebehov: {},
      brevArray: [],
    });
    mocks.mapDialogmoteDataSM.mockReset().mockReturnValue({ referater: [] });
    mocks.post.mockReset().mockResolvedValue([]);
    mocks.validate.mockReset().mockResolvedValue("synthetic-idporten-token");
  });

  it("returns the existing response when the Flaggskipet token exchange times out", async () => {
    let resolveExchange:
      | ((value: { ok: true; token: string }) => void)
      | undefined;
    mocks.exchange.mockImplementation(
      () =>
        new Promise<{ ok: true; token: string }>((resolve) => {
          resolveExchange = resolve;
        }),
    );
    const timeoutController = new AbortController();
    const timeoutSpy = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(timeoutController.signal);
    const res = response();
    const responsePromise = handler(req, res as unknown as NextApiResponse);

    try {
      await vi.waitFor(() => expect(mocks.exchange).toHaveBeenCalledOnce());
      timeoutController.abort(new DOMException("Timed out", "TimeoutError"));
      await responsePromise;

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        referater: [],
        tiltakspakke2Gruppe: "ukjent",
      });

      if (!resolveExchange) {
        throw new Error("Expected the Flaggskipet exchange to start");
      }
      resolveExchange({ ok: true, token: "synthetic-obo-token" });
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      expect(mocks.post).not.toHaveBeenCalled();
    } finally {
      timeoutController.abort();
      timeoutSpy.mockRestore();
    }
  });
});
