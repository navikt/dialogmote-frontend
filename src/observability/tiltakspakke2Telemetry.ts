import { isInitialized, pushEvent } from "@nais/apm";
import { z } from "zod";
import { TILTAKSPAKKE_2_GRUPPER } from "@/types/shared/tiltakspakke2";

const EVENT_NAME = "aid_dialogmote";
const EVENT_DOMAIN = "aid";
const FIXED_ATTRIBUTES = {
  schema_version: "1",
  tiltakspakke: "DIALOGMOTE_TILTAKSPAKKE_2",
} as const;

const flateSchema = z.enum([
  "oversikt_arbeidsgiver",
  "oversikt_sykmeldt",
  "meld_behov_arbeidsgiver",
]);

const elementSchema = z.enum([
  "forberede",
  "hvem_med",
  "bidrag",
  "etter_mote",
  "unntak",
  "idebanken",
  "hjelp_utenom_mote",
  "hjelpemiddelsentral",
  "kontakt_nav",
]);

const visningSchema = z.object({
  hendelse: z.enum(["vist", "sendt"]),
  flate: flateSchema,
  gruppe: z.enum(TILTAKSPAKKE_2_GRUPPER),
  variant: z.enum(["tiltak", "standard"]),
});

const innholdSchema = z.object({
  hendelse: z.enum(["aapnet", "lenke"]),
  flate: flateSchema,
  element: elementSchema,
});

const eventSchema = z.union([visningSchema, innholdSchema]);

export type Tiltakspakke2Flate = z.infer<typeof flateSchema>;
export type Tiltakspakke2Element = z.infer<typeof elementSchema>;
export type Tiltakspakke2Event = z.infer<typeof eventSchema>;

const toAttributes = (event: Tiltakspakke2Event): Record<string, string> =>
  "element" in event
    ? // The content exists only in the treatment variant.
      { ...FIXED_ATTRIBUTES, ...event, gruppe: "tiltak", variant: "tiltak" }
    : { ...FIXED_ATTRIBUTES, ...event };

/**
 * Reports tiltakspakke 2 use to Grafana Faro as closed categories only.
 * Browser events are incomplete, so missing events are not zero use.
 */
export const trackTiltakspakke2 = (event: Tiltakspakke2Event): void => {
  try {
    if (!isInitialized()) return;
    const parsed = eventSchema.safeParse(event);
    if (!parsed.success) return;
    pushEvent(EVENT_NAME, toAttributes(parsed.data), EVENT_DOMAIN);
  } catch {
    // Measurement must never break the page.
  }
};

export const tiltakspakke2InnholdTracker = (flate: Tiltakspakke2Flate) => ({
  onOpenChange: (element: Tiltakspakke2Element) => (open: boolean) => {
    if (open) trackTiltakspakke2({ hendelse: "aapnet", flate, element });
  },
  onLinkClick: (element: Tiltakspakke2Element) => () =>
    trackTiltakspakke2({ hendelse: "lenke", flate, element }),
});
