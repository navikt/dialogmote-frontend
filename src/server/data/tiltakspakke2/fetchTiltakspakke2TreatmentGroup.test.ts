import type { NextApiRequest } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoggedUpstreamError } from "@/server/observability/LoggedUpstreamError";
import {
  fetchTiltakspakke2TreatmentGroupForEmployer,
  fetchTiltakspakke2TreatmentGroupForPerson,
} from "./fetchTiltakspakke2TreatmentGroup";

const mocks = vi.hoisted(() => ({
  enabled: true,
  isMockBackend: false,
  host: "http://flaggskipet",
  clientId: "dev-gcp:team-esyfo:flaggskipet",
  post: vi.fn(),
}));

vi.mock("@/server/tokenXFetch/tokenXFetchPost", () => ({
  tokenXFetchPost: mocks.post,
}));

vi.mock("@/server/utils/serverEnv", () => ({
  default: {
    get FLAGGSKIPET_HOST() {
      return mocks.host;
    },
    get FLAGGSKIPET_CLIENT_ID() {
      return mocks.clientId;
    },
    get TILTAKSPAKKE_2_ENABLED() {
      return mocks.enabled ? "true" : "false";
    },
  },
  get isMockBackend() {
    return mocks.isMockBackend;
  },
}));

const req = {} as NextApiRequest;
const orgnummer = "123456789";

const assessment = (
  tiltakspakkeId: string,
  orgnummer: string,
  deltakelse: string,
) => [
  {
    tiltakspakkeId,
    virksomheter: [{ orgnummer, deltakelse }],
  },
];

describe("fetchTiltakspakke2TreatmentGroup", () => {
  beforeEach(() => {
    mocks.enabled = true;
    mocks.isMockBackend = false;
    mocks.host = "http://flaggskipet";
    mocks.clientId = "dev-gcp:team-esyfo:flaggskipet";
    mocks.post.mockReset();
  });

  it("assesses only the authorized employer organization", async () => {
    mocks.post.mockResolvedValue(
      assessment("DIALOGMOTE_TILTAKSPAKKE_2", orgnummer, "TILTAKSGRUPPE"),
    );

    await expect(
      fetchTiltakspakke2TreatmentGroupForEmployer(req, orgnummer),
    ).resolves.toBe(true);

    expect(mocks.post).toHaveBeenCalledWith(
      expect.objectContaining({
        endpoint: "http://flaggskipet/api/v1/tiltakspakker/vurdering",
        data: { orgnumre: [orgnummer] },
        signal: expect.any(AbortSignal),
        redirect: "error",
      }),
    );
  });

  it("uses the authenticated person's Flaggskipet assessment", async () => {
    mocks.post.mockResolvedValue(
      assessment("DIALOGMOTE_TILTAKSPAKKE_2", "123456780", "TILTAKSGRUPPE"),
    );

    await expect(fetchTiltakspakke2TreatmentGroupForPerson(req)).resolves.toBe(
      true,
    );

    expect(mocks.post).toHaveBeenCalledWith(
      expect.objectContaining({
        endpoint: "http://flaggskipet/api/v1/tiltakspakker/vurdering/person",
        data: undefined,
      }),
    );
  });

  it("does not call Flaggskipet when the feature is disabled", async () => {
    mocks.enabled = false;

    await expect(fetchTiltakspakke2TreatmentGroupForPerson(req)).resolves.toBe(
      false,
    );

    expect(mocks.post).not.toHaveBeenCalled();
  });

  it.each([
    ["the host", { host: "" }],
    ["the TokenX audience", { clientId: "" }],
    ["a safe HTTP host", { host: "file:///tmp/flaggskipet" }],
  ])(
    "returns false without a request when %s is not configured",
    async (_name, config) => {
      Object.assign(mocks, config);

      await expect(
        fetchTiltakspakke2TreatmentGroupForPerson(req),
      ).resolves.toBe(false);

      expect(mocks.post).not.toHaveBeenCalled();
    },
  );

  it("does not send an invalid employer organization number", async () => {
    await expect(
      fetchTiltakspakke2TreatmentGroupForEmployer(req, "invalid"),
    ).resolves.toBe(false);

    expect(mocks.post).not.toHaveBeenCalled();
  });

  it("fails closed when the assessment response has an invalid shape", async () => {
    mocks.post.mockResolvedValue(
      assessment("DIALOGMOTE_TILTAKSPAKKE_2", orgnummer, "NOT_A_GROUP"),
    );

    await expect(
      fetchTiltakspakke2TreatmentGroupForEmployer(req, orgnummer),
    ).resolves.toBe(false);
  });

  it("fails closed when Flaggskipet returns a diagnosed upstream error", async () => {
    mocks.post.mockRejectedValue(new LoggedUpstreamError(503));

    await expect(fetchTiltakspakke2TreatmentGroupForPerson(req)).resolves.toBe(
      false,
    );
  });

  it("fails closed when the Flaggskipet request times out", async () => {
    mocks.post.mockRejectedValue(new DOMException("Timed out", "TimeoutError"));

    await expect(fetchTiltakspakke2TreatmentGroupForPerson(req)).resolves.toBe(
      false,
    );
  });

  it("does not treat a different package or organization as assigned", async () => {
    mocks.post.mockResolvedValue(
      assessment("OPPFOLGINGSPLAN_TILTAKSPAKKE_1", orgnummer, "TILTAKSGRUPPE"),
    );
    await expect(
      fetchTiltakspakke2TreatmentGroupForEmployer(req, orgnummer),
    ).resolves.toBe(false);

    mocks.post.mockResolvedValue(
      assessment("DIALOGMOTE_TILTAKSPAKKE_2", "123456780", "TILTAKSGRUPPE"),
    );
    await expect(
      fetchTiltakspakke2TreatmentGroupForEmployer(req, orgnummer),
    ).resolves.toBe(false);
  });
});
