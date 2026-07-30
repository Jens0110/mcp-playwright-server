import { browserPool } from "../utils/browser-pool.js";

export async function navigate(params: {
  url: string;
  timeout?: number;
  session_id?: string;
}): Promise<{
  url: string;
  title: string;
  status: number;
  content_length: number;
  timestamp: string;
}> {
  const { url, timeout = 30000, session_id = "default" } = params;

  if (!url.startsWith("http")) {
    throw new Error("URL must start with http:// or https://");
  }

  const page = await browserPool.getPage(session_id);

  const response = await page.goto(url, {
    waitUntil: "networkidle",
    timeout,
  });

  if (!response) {
    throw new Error(`Failed to navigate to ${url}`);
  }

  const title = await page.title();
  const content = await page.content();

  return {
    url: page.url(),
    title,
    status: response.status(),
    content_length: content.length,
    timestamp: new Date().toISOString(),
  };
}
