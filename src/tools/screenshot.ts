import { browserPool } from "../utils/browser-pool.js";
import * as fs from "fs";
import * as path from "path";

export async function screenshot(params: {
  session_id?: string;
  filename?: string;
  full_page?: boolean;
}): Promise<{
  filepath: string;
  size: number;
  timestamp: string;
  message: string;
}> {
  const {
    session_id = "default",
    full_page = false,
    filename = `screenshot-${Date.now()}.png`,
  } = params;

  const page = await browserPool.getPage(session_id);
  const screenshotsDir = path.join(process.env.HOME || "/tmp", ".cache", "research-modular", "screenshots");

  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const filepath = path.join(screenshotsDir, filename);

  await page.screenshot({
    path: filepath,
    fullPage: full_page,
  });

  const stats = fs.statSync(filepath);

  return {
    filepath,
    size: stats.size,
    timestamp: new Date().toISOString(),
    message: `Screenshot saved: ${filename} (${stats.size} bytes)`,
  };
}
