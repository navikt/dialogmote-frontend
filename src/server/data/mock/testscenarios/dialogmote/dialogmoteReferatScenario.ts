import { leggTilDagerPaDato } from "@/common/utils/dateUtils";
import { referatDocument } from "@/server/data/mock/brev/referatDocument";
import { BrevBuilder } from "@/server/data/mock/builders/brevBuilder";
import { MotebehovBuilder } from "@/server/data/mock/builders/motebehovBuilder";
import { TestScenarioBuilder } from "@/server/data/mock/builders/testScenarioBuilder";
import type { MockSetup } from "../../getMockDb";

export const dialogmoteReferatScenario: MockSetup = new TestScenarioBuilder()
  .withTestScenario("DIALOGMOTE_REFERAT")
  .withSykmeldt(true)
  .withMotebehov(
    new MotebehovBuilder()
      .withVisMotebehov(true)
      .withSkjematype("MELD_BEHOV")
      .build(),
  )
  .withBrev(
    new BrevBuilder()
      .witUuid("126")
      .withBrevtype("REFERAT")
      .withCreatedAt(leggTilDagerPaDato(new Date(), -3))
      .withTid(leggTilDagerPaDato(new Date(), -5))
      .withDocument(referatDocument)
      .build(),
  )
  .build();
