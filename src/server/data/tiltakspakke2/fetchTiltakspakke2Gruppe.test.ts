import type { NextApiRequest } from "next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoggedUpstreamError } from "@/server/observability/LoggedUpstreamError";
import {
  fetchTiltakspakke2GruppeAG,
  fetchTiltakspakke2GruppeSM,
} from "./fetchTiltakspakke2Gruppe";

const mocks = vi.hoisted(() => ({
  isMockBackend: false,
  post: vi.fn(),
}));

vi.mock("@/server/tokenXFetch/tokenXFetchPost", () => ({
  tokenXFetchPost: mocks.post,
}));

vi.mock("@/server/utils/serverEnv", () => ({
  default: { FLAGGSKIPET_HOST: "http://flaggskipet" },
  get isMockBackend() {
    return mocks.isMockBackend;
  },
}));

const req = {} as NextApiRequest;
const orgnummer = "123456789";
const annetOrgnummer = "987654321";

const vurdering = (
  virksomheter: { orgnummer: string; deltakelse: string }[],
  tiltakspakkeId = "DIALOGMOTE_TILTAKSPAKKE_2",
) => [{ tiltakspakkeId, virksomheter }];

describe("fetchTiltakspakke2Gruppe", () => {
  beforeEach(() => {
    mocks.isMockBackend = false;
    mocks.post.mockReset();
    vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_ENABLED", "true");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("asks only about the employer's organisation, with a timeout", async () => {
    mocks.post.mockResolvedValue(
      vurdering([{ orgnummer, deltakelse: "TILTAKSGRUPPE" }]),
    );

    await expect(fetchTiltakspakke2GruppeAG(req, orgnummer)).resolves.toBe(
      "tiltak",
    );
    expect(mocks.post).toHaveBeenCalledWith(
      expect.objectContaining({
        endpoint: "http://flaggskipet/api/v1/tiltakspakker/vurdering",
        data: { orgnumre: [orgnummer] },
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("gives a sykmeldt with employers in several groups the treatment group", async () => {
    mocks.post.mockResolvedValue(
      vurdering([
        { orgnummer: annetOrgnummer, deltakelse: "KONTROLLGRUPPE" },
        { orgnummer, deltakelse: "TILTAKSGRUPPE" },
      ]),
    );

    await expect(fetchTiltakspakke2GruppeSM(req)).resolves.toBe("tiltak");
    expect(mocks.post).toHaveBeenCalledWith(
      expect.objectContaining({
        endpoint: "http://flaggskipet/api/v1/tiltakspakker/vurdering/person",
        data: undefined,
      }),
    );
  });

  it.each([
    ["KONTROLLGRUPPE", "kontroll"],
    ["UTENFOR_SCOPE", "utenfor_scope"],
  ])("reports %s as %s", async (deltakelse, gruppe) => {
    mocks.post.mockResolvedValue(vurdering([{ orgnummer, deltakelse }]));

    await expect(fetchTiltakspakke2GruppeAG(req, orgnummer)).resolves.toBe(
      gruppe,
    );
  });

  it.each([
    [
      "another tiltakspakke",
      vurdering(
        [{ orgnummer, deltakelse: "TILTAKSGRUPPE" }],
        "OPPFOLGINGSPLAN_TILTAKSPAKKE_1",
      ),
    ],
    [
      "another organisation",
      vurdering([{ orgnummer: annetOrgnummer, deltakelse: "TILTAKSGRUPPE" }]),
    ],
  ])("does not count %s", async (_name, response) => {
    mocks.post.mockResolvedValue(response);

    await expect(fetchTiltakspakke2GruppeAG(req, orgnummer)).resolves.toBe(
      "ukjent",
    );
  });

  it("calls Flaggskipet without waiting for the answer while the new content is off", async () => {
    vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_ENABLED", "false");
    mocks.post.mockReturnValue(new Promise(() => {}));

    await expect(
      fetchTiltakspakke2GruppeAG(req, orgnummer),
    ).resolves.toBeUndefined();
    expect(mocks.post).toHaveBeenCalledOnce();
  }, 1000);

  it.each([
    ["Tiltakspakke 2 is chosen", "true", "tiltakspakke-2", "tiltak"],
    ["Standard is chosen", "true", "standard", undefined],
    ["nothing is chosen", "true", undefined, undefined],
    [
      "Tiltakspakke 2 is chosen but the feature is off",
      "false",
      "tiltakspakke-2",
      undefined,
    ],
  ])(
    "uses the demo choice instead of Flaggskipet when %s",
    async (_name, enabled, variant, expected) => {
      mocks.isMockBackend = true;
      vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_ENABLED", enabled);
      const demoReq = {
        cookies: variant ? { "demo-tiltakspakke-variant": variant } : {},
      } as unknown as NextApiRequest;

      await expect(fetchTiltakspakke2GruppeSM(demoReq)).resolves.toBe(expected);
      expect(mocks.post).not.toHaveBeenCalled();
    },
  );

  it.each([
    [
      "the response has an unexpected shape",
      () =>
        mocks.post.mockResolvedValue(
          vurdering([{ orgnummer, deltakelse: "NOT_A_GROUP" }]),
        ),
    ],
    [
      "Flaggskipet fails",
      () => mocks.post.mockRejectedValue(new LoggedUpstreamError(503)),
    ],
    [
      "the login cannot be validated",
      () => mocks.post.mockRejectedValue(new Error("JWKS unavailable")),
    ],
  ])("reports ukjent when %s", async (_name, arrange) => {
    arrange();

    await expect(fetchTiltakspakke2GruppeSM(req)).resolves.toBe("ukjent");
  });
});
