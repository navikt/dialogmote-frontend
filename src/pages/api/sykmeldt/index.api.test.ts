import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import handler from "./index.api";

const mocks = vi.hoisted(() => ({
  fetchConcurrentDataSM: vi.fn(),
  fetchTiltakspakke2TreatmentGroupForPerson: vi.fn(),
  mapDialogmoteDataSM: vi.fn(),
}));

vi.mock("@/server/data/sykmeldt/fetchConcurrentDataSM", () => ({
  fetchConcurrentDataSM: mocks.fetchConcurrentDataSM,
}));
vi.mock("@/server/data/tiltakspakke2/fetchTiltakspakke2TreatmentGroup", () => ({
  fetchTiltakspakke2TreatmentGroupForPerson:
    mocks.fetchTiltakspakke2TreatmentGroupForPerson,
}));
vi.mock("@/server/data/sykmeldt/mapDialogmoteDataSM", () => ({
  mapDialogmoteDataSM: mocks.mapDialogmoteDataSM,
}));

const response = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res;
};

describe("sykmeldt dialogmote API", () => {
  beforeEach(() => {
    mocks.fetchConcurrentDataSM.mockReset().mockResolvedValue({
      motebehov: {},
      brevArray: [],
    });
    mocks.fetchTiltakspakke2TreatmentGroupForPerson
      .mockReset()
      .mockResolvedValue("kontroll");
    mocks.mapDialogmoteDataSM.mockReset().mockReturnValue({ referater: [] });
  });

  it("adds only the treatment-group result to the mapped response", async () => {
    const req = {} as NextApiRequest;
    const res = response();

    await handler(req, res as unknown as NextApiResponse);

    expect(
      mocks.fetchTiltakspakke2TreatmentGroupForPerson,
    ).toHaveBeenCalledWith(req);
    expect(res.json).toHaveBeenCalledWith({
      referater: [],
      tiltakspakke2Gruppe: "kontroll",
    });
  });
});
