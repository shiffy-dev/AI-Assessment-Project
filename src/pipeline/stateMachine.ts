export const PIPELINE_STAGES = [
  "INIT",
  "SOURCES_LOADED",
  "LIVE_DOCUMENTS_FETCHED",
  "DOCUMENTS_CLEANED",
  "DOCUMENTS_SEGMENTED",
  "SNAPSHOT_DIFF_COMPLETE",
  "CROSS_DOCUMENT_CHECK_COMPLETE",
  "RISK_BRIEFING_DRAFTED",
  "HALLUCINATION_VALIDATED",
  "FINAL_BRIEFING_WRITTEN",
  "STAKEHOLDER_ROUTING_COMPLETE",
  "AUDIT_LOG_EXPORTED",
  "VALIDATION_COMPLETE",
  "RESULTS_FINALISED",
] as const;

export type PipelineStage = typeof PIPELINE_STAGES[number];

export function assertNextStage(current: PipelineStage, next: PipelineStage) {
  const i = PIPELINE_STAGES.indexOf(current);
  const j = PIPELINE_STAGES.indexOf(next);

  if (j !== i + 1) {
    throw new Error(
      `Invalid stage transition: ${current} → ${next}`
    );
  }
}