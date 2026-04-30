import { callLLMWithRetry } from "../utils/llm.ts";

type Section = {
  section_id: string;
  document_id: string;
  text: string;
};

export async function runSnapshotDiff(
  sections: Section[],
  snapshotA: string
) {
  // -----------------------------
  // 1. SAFETY CHECK (CRITICAL)
  // -----------------------------
  if (!sections || sections.length === 0) {
    return [
      {
        change_id: "chg_empty_input",
        type: "no_material_change",
        before: snapshotA,
        after: "No current sections provided for comparison.",
        severity: "none",
        affected_section_ids: [],
        risk_summary:
          "No live document data was provided. Diff cannot be computed.",
      },
    ];
  }

  // -----------------------------
  // 2. FILTER DOCUMENT A ONLY
  // -----------------------------
  const docA = sections
    .filter((s) => s.document_id === "A")
    .map((s) => ({
      section_id: s.section_id,
      text: s.text,
    }));

  if (docA.length === 0) {
    return [
      {
        change_id: "chg_no_docA",
        type: "no_material_change",
        before: snapshotA,
        after: "Document A sections missing after filtering.",
        severity: "none",
        affected_section_ids: [],
        risk_summary:
          "No Document A sections found. Check ingestion pipeline.",
      },
    ];
  }

  // -----------------------------
  // 3. LLM PROMPT (SEMANTIC DIFF)
  // -----------------------------
  const prompt = {
    task: "semantic_diff_with_grounding",

    snapshot: snapshotA,

    current_sections: docA,

    strict_rules: [
      "Compare MEANING, not text presence",
      "Do NOT output raw added sentences",
      "Detect regulatory / compliance changes only",
      "Map current statements to snapshot obligations",
      "If something is new, explain compliance impact",
      "Focus on licensing, leverage, funds, jurisdiction, risk"
    ],

    output_schema: {
      required_fields: [
        "change_id",
        "type",
        "before",
        "after",
        "severity",
        "affected_section_ids",
        "risk_summary",
      ],
      allowed_types: [
        "addition",
        "removal",
        "modification",
        "clarification",
        "no_material_change",
      ],
      allowed_severity: ["critical", "major", "minor", "none"],
    },
  };

  // -----------------------------
  // 4. LLM CALL (RETRY SAFE)
  // -----------------------------
  const result = await callLLMWithRetry(prompt, {
    stage: "SNAPSHOT_DIFF_COMPLETE",
    outputPath: "artifacts/semantic_diff.json",
    maxRetries: 3,
  });

  // -----------------------------
  // 5. FINAL GUARD (ENSURES VALID OUTPUT)
  // -----------------------------
  if (!Array.isArray(result)) {
    return [
      {
        change_id: "chg_invalid_output",
        type: "no_material_change",
        before: snapshotA,
        after: "Invalid LLM output format",
        severity: "none",
        affected_section_ids: [],
        risk_summary:
          "LLM did not return valid array format. Check prompt or model response.",
      },
    ];
  }

  return result;
}