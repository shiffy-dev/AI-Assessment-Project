import * as fs from "fs";
import * as path from "path";
import { runSnapshotDiff } from "./snapshotDiff.ts";

async function main() {
  console.log("RUNNING SNAPSHOT DIFF\n");

  const snapshotA = fs.readFileSync(
    path.resolve(process.cwd(), "data/previous_snapshot_document_a.txt"),
    "utf-8"
  );

  const corpus: Array<{ document_id: string; section_id: string; text: string }> = [];

  console.log("CORPUS LENGTH:", corpus.length);
  console.log("FIRST ITEM:", corpus[0]);

  const result = await runSnapshotDiff(corpus, snapshotA);

  console.log("OUTPUT:\n");
  console.dir(result, { depth: null });
}
main().catch((err) => {
  console.error("ERROR:", err);
});