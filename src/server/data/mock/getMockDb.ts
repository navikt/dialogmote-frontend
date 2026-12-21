import type { NextApiRequest } from "next";
import { TEST_SESSION_ID } from "@/common/api/fetch";
import type { MotebehovStatusDTO } from "@/server/service/schema/motebehovSchema";
import type { SykmeldtDTO } from "@/server/service/schema/sykmeldtSchema";
import { handleQueryParamError } from "@/server/utils/errors";
import type { Brev } from "@/types/shared/brev";
import { getMockSetupForScenario } from "./activeMockData";

export type TestScenario =
  | "MELD_BEHOV"
  | "SVAR_BEHOV"
  | "MOTEBEHOV_MELDT"
  | "MOTEBEHOV_SVART_JA"
  | "DIALOGMOTE_INNKALLING"
  | "DIALOGMOTE_ENDRET"
  | "DIALOGMOTE_ENDRET_V2"
  | "DIALOGMOTE_AVLYST"
  | "DIALOGMOTE_REFERAT";

export interface MockSetup {
  sykmeldt?: SykmeldtDTO; //For arbeidsgiver
  brev: Brev[];
  motebehovSM: MotebehovStatusDTO;
  motebehovAG: MotebehovStatusDTO;
  activeTestScenario: TestScenario;
}

declare global {
  var _mockDb: { [key: string]: MockSetup };
}

/**
 * Whenever next.js hot-reloads, a new mock DB instance was created, meaning
 * that mutations were not persisted. Putting the MockDB on the global object
 * fixes this, but that only needs to be done when we are developing locally.
 */
global._mockDb = global._mockDb || {};

const cloneMockSetup = (setup: MockSetup): MockSetup => structuredClone(setup);

export function assignNewDbSetup(newSetup: MockSetup, sessionId: string): void {
  global._mockDb[sessionId] = cloneMockSetup(newSetup);
}

const getMockDb = (req: NextApiRequest): MockSetup => {
  const sessionId = req.headers[TEST_SESSION_ID];

  if (typeof sessionId !== "string") {
    return handleQueryParamError();
  }

  // global._mockDb = new FakeMockDB();
  let storedSetup = global._mockDb[sessionId];

  if (!storedSetup) {
    assignNewDbSetup(getMockSetupForScenario("MELD_BEHOV"), sessionId);
    storedSetup = global._mockDb[sessionId];
  }

  return storedSetup;
};

export default getMockDb;
