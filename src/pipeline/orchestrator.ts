import { assertNextStage, type PipelineStage } from "./stateMachine.js";
import { runIngestion } from "../ingestion/fetcher.js";
import { cleanDocuments } from "../ingestion/cleaner.js";
import { segmentDocuments } from "../ingestion/segmenter.js";
import { runSnapshotDiff } from "../diff/snapshotDiff.js";
import { runCrossDocumentCheck } from "../diff/crossDocument.js";
import { generateRiskBriefing } from "../briefing/riskBriefing.js";
import { routeToStakeholders } from "../briefing/routing.js";

export async function runPipeline(context: any) {
  let stage: PipelineStage = "INIT";

  const transition = async (
    nextStage: PipelineStage,
    fn: () => Promise<any> | any
  ) => {
    assertNextStage(stage, nextStage);
    stage = nextStage;
    context.stage = stage;
    return await fn();
  };

  // 1. ingestion
  await transition("SOURCES_LOADED", async () => context);

  const liveDocs = await transition(
    "LIVE_DOCUMENTS_FETCHED",
    () => runIngestion(context.sources)
  );

  const cleaned = await transition(
    "DOCUMENTS_CLEANED",
    () => cleanDocuments(liveDocs)
  );

  const segmented = await transition(
    "DOCUMENTS_SEGMENTED",
    () => segmentDocuments(cleaned)
  );

  const diff = await transition(
    "SNAPSHOT_DIFF_COMPLETE",
    () => runSnapshotDiff(segmented, context.snapshotA)
  );

  const contradictions = await transition(
    "CROSS_DOCUMENT_CHECK_COMPLETE",
    () => runCrossDocumentCheck(segmented)
  );

  const briefing = await transition(
    "RISK_BRIEFING_DRAFTED",
    () => generateRiskBriefing(diff, contradictions)
  );

  const routing = await transition(
    "STAKEHOLDER_ROUTING_COMPLETE",
    () => routeToStakeholders(briefing)
  );

  return {
    stage,
    artifacts: {
      diff,
      contradictions,
      briefing,
      routing,
    },
  };
}