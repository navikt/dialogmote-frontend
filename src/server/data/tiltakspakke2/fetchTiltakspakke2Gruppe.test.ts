import type { NextApiRequest } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
      undefined,
    ],
    [
      "another organisation",
      vurdering([{ orgnummer: annetOrgnummer, deltakelse: "TILTAKSGRUPPE" }]),
      "ukjent",
    ],
  ])("does not count %s", async (_name, response, expected) => {
    mocks.post.mockResolvedValue(response);

    await expect(fetchTiltakspakke2GruppeAG(req, orgnummer)).resolves.toBe(
      expected,
    );
  });

  it("does not return a group when Flaggskipet hides the package", async () => {
    mocks.post.mockResolvedValue([]);

    await expect(
      fetchTiltakspakke2GruppeAG(req, orgnummer),
    ).resolves.toBeUndefined();
  });

  it.each([
    ["Tiltakspakke 2 is chosen", "tiltakspakke-2", "tiltak"],
    ["Standard is chosen", "standard", undefined],
    ["nothing is chosen", undefined, undefined],
  ])(
    "uses the demo choice instead of Flaggskipet when %s",
    async (_name, variant, expected) => {
      mocks.isMockBackend = true;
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
