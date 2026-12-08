import type { NextApiRequest, NextApiResponse } from "next";
import { fetchConcurrentDataSM } from "@/server/data/sykmeldt/fetchConcurrentDataSM";
import { mapDialogmoteDataSM } from "@/server/data/sykmeldt/mapDialogmoteDataSM";
import { fetchTiltakspakke2TreatmentGroupForPerson } from "@/server/data/tiltakspakke2/fetchTiltakspakke2TreatmentGroup";
import { withUpstreamErrorResponse } from "@/server/observability/withUpstreamErrorResponse";

const handler = async (
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> => {
  const [data, tiltakspakke2Gruppe] = await Promise.all([
    fetchConcurrentDataSM(req),
    fetchTiltakspakke2TreatmentGroupForPerson(req),
  ]);

  if (data) {
    const { motebehov, brevArray } = data;
    const combinedData = {
      ...mapDialogmoteDataSM(motebehov, brevArray),
      tiltakspakke2Gruppe,
    };
    res.status(200).json(combinedData);
  } else {
    res.status(500).json({ error: "Failed to fetch data" });
  }
};

export default withUpstreamErrorResponse(handler);
