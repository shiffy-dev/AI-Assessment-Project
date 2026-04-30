import * as cheerio from "cheerio";
import * as crypto from "crypto";

export type CleanSection = {
  document_id: string;
  document_name: string;
  source_url: string;
  section_id: string;
  section_title: string;
  text: string;
  character_count: number;
  content_hash: string;
};

function hash(text: string) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

function normalizeText(t: string) {
  return t
    .replace(/\s+/g, " ")
    .replace(/\n+/g, "\n")
    .trim();
}

export function cleanDocuments(rawDocs: any[]): CleanSection[] {
  const output: CleanSection[] = [];

  for (const doc of rawDocs) {
    if (doc.status !== "success") continue;

    const $ = cheerio.load(doc.html);

    // remove leftover junk
    $("script, style, noscript, iframe").remove();

    const sections: { title: string; text: string }[] = [];

    let currentTitle = "UNKNOWN_SECTION";
    let buffer: string[] = [];

    const pushSection = () => {
      if (buffer.length === 0) return;

      const text = normalizeText(buffer.join(" "));
      sections.push({
        title: currentTitle,
        text,
      });

      buffer = [];
    };

    // semantic traversal
    $("body")
      .find("h1, h2, h3, h4, p, li")
      .each((_: number, el: any) => {
        const tag = el.tagName.toLowerCase();
        const text = normalizeText($(el).text());

        if (!text) return;

        if (tag.startsWith("h")) {
          pushSection();
          currentTitle = text;
        } else {
          buffer.push(text);
        }
      });

    pushSection();

    // convert to structured output
    sections.forEach((s, idx) => {
      const sectionText = s.text;

      const section: CleanSection = {
        document_id: doc.document_id,
        document_name: doc.name,
        source_url: doc.url,
        section_id: `${doc.document_id}-${String(idx + 1).padStart(3, "0")}`,
        section_title: s.title,
        text: sectionText,
        character_count: sectionText.length,
        content_hash: hash(sectionText),
      };

      output.push(section);
    });
  }

  return output;
}