import type { Brev, Referat } from "./brev";
import type { Motebehov } from "./motebehov";
import type { Sykmeldt } from "./sykmeldt";
import type { Tiltakspakke2Gruppe } from "./tiltakspakke2";

export interface DialogmoteData {
  sykmeldt?: Sykmeldt;
  moteinnkalling?: Brev;
  referater: Referat[];
  motebehov?: Motebehov;
  tiltakspakke2Gruppe?: Tiltakspakke2Gruppe;
}
