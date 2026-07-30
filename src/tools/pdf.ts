import { browserPool } from "../utils/browser-pool.js";
import * as fs from "fs";
import * as path from "path";

export async function pdf(params: {
  session_id?: string;
  filename?: string;
  format?: "A4" | "Letter";
  margin?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
}): Promise<{
  filepath: string;
  size: number;
  timestamp: string;
  message: string;
}> {
  const {
    session_id = "default",
    filename = `page-${Date.now()}.pdf`,
    format = "A4",
    margin = { top: "1cm", right: "1cm", bottom: "1cm", left: "1cm" },
  } = params;

  const page = await browserPool.getPage(session_id);
  const pdfDir = path.join(process.env.HOME || "/tmp", ".cache", "research-modular", "pdfs");

  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }

  const filepath = path.join(pdfDir, filename);

  await page.pdf({
    path: filepath,
    format,
    margin,
    printBackground: true,
  });

  const stats = fs.statSync(filepath);

  return {
    filepath,
    size: stats.size,
    timestamp: new Date().toISOString(),
    message: `PDF saved: ${filename} (${stats.size} bytes)`,
  };
}
