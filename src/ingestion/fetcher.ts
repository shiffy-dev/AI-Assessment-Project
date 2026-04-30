import { chromium } from "playwright";

export type RawDocument = {
  document_id: string;
  name: string;
  url: string;
  html: string;
  status: "success" | "failed";
  error?: string;
};

export async function runIngestion(sources: any): Promise<RawDocument[]> {
  const browser = await chromium.launch({ headless: true });

  const results: RawDocument[] = [];

  for (const doc of sources.documents) {
    const page = await browser.newPage();

    try {
      await page.goto(doc.url, {
        waitUntil: "networkidle",
        timeout: 60000,
      });

      // aggressive cleanup BEFORE extraction
      await page.evaluate(() => {
        const selectorsToRemove = [
          "script",
          "style",
          "noscript",
          "iframe",
          "header",
          "footer",
          "nav",
          "[class*='cookie']",
          "[id*='cookie']",
          "[class*='banner']",
          "[id*='banner']",
          "[aria-label*='cookie']",
          ".modal",
          ".popup",
          ".advert",
        ];

        selectorsToRemove.forEach((sel) => {
          document.querySelectorAll(sel).forEach((el) => el.remove());
        });

        // try closing overlays
        document.body.querySelectorAll("*").forEach((el) => {
          const style = window.getComputedStyle(el);
          if (style.position === "fixed" && style.zIndex > "1000") {
            el.remove();
          }
        });
      });

      const html = await page.content();

      results.push({
        document_id: doc.document_id,
        name: doc.name,
        url: doc.url,
        html,
        status: "success",
      });
    } catch (err: any) {
      results.push({
        document_id: doc.document_id,
        name: doc.name,
        url: doc.url,
        html: "",
        status: "failed",
        error: err.message,
      });
    } finally {
      await page.close();
    }
  }

  await browser.close();
  return results;
}