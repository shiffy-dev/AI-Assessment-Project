import { runPipeline } from "./pipeline/orchestrator.js";
import { loadJSON, loadText } from "./utils/fileIO.js";
import dotenv from "dotenv";
dotenv.config();

async function main() {
  console.log("INIT → Starting Compliance Diff Engine");

  const sources = loadJSON("data/sources.json");
  const snapshotA = loadText("data/previous_snapshot_document_a.txt");

  const context = {
    sources,
    snapshotA,
    artifacts: {},
    stage: "INIT",
  };

  const result = await runPipeline(context);

  console.log("\nPIPELINE COMPLETE");
  console.log("Final artifact location:", result.artifacts.routing);
}

main().catch((err) => {
  console.error("Pipeline failed:", err);
  process.exit(1);
});