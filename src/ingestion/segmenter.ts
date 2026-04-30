export function segmentDocuments(sections: any[]) {
  const CHUNK_SIZE = 1200; // safe LLM token window heuristic

  const chunks: any[] = [];

  for (const section of sections) {
    const words = section.text.split(" ");

    let buffer: string[] = [];
    let chunkIndex = 0;

    for (const word of words) {
      buffer.push(word);

      if (buffer.join(" ").length >= CHUNK_SIZE) {
        chunks.push({
          ...section,
          chunk_id: `${section.section_id}-C${chunkIndex}`,
          text: buffer.join(" "),
        });

        buffer = [];
        chunkIndex++;
      }
    }

    if (buffer.length > 0) {
      chunks.push({
        ...section,
        chunk_id: `${section.section_id}-C${chunkIndex}`,
        text: buffer.join(" "),
      });
    }
  }

  return chunks;
}