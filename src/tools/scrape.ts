import { browserPool } from "../utils/browser-pool.js";
import { parse } from "node-html-parser";

export async function scrape(params: {
  session_id?: string;
  selector?: string;
  extract_text?: boolean;
  extract_links?: boolean;
  extract_images?: boolean;
  extract_forms?: boolean;
  format?: "json" | "markdown" | "html";
}): Promise<any> {
  const {
    session_id = "default",
    extract_text = true,
    extract_links = true,
    extract_images = false,
    extract_forms = false,
    format = "json",
  } = params;

  const page = await browserPool.getPage(session_id);
  const htmlContent = await page.content();

  const root = parse(htmlContent);
  const result: any = {
    timestamp: new Date().toISOString(),
    url: page.url(),
    data: {},
  };

  // Extract text content
  if (extract_text) {
    const texts = root
      .querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, span")
      .map((el) => el.text)
      .filter((text) => text.trim().length > 0)
      .slice(0, 50); // Limit to first 50 text elements

    result.data.text = texts;
  }

  // Extract links
  if (extract_links) {
    const links = root
      .querySelectorAll("a")
      .map((el) => ({
        text: el.text.trim(),
        href: el.getAttribute("href"),
      }))
      .filter((link) => link.href && link.href.startsWith("http"))
      .slice(0, 30);

    result.data.links = links;
  }

  // Extract images
  if (extract_images) {
    const images = root
      .querySelectorAll("img")
      .map((el) => ({
        src: el.getAttribute("src"),
        alt: el.getAttribute("alt") || "",
      }))
      .filter((img) => img.src)
      .slice(0, 20);

    result.data.images = images;
  }

  // Extract forms
  if (extract_forms) {
    const forms = root.querySelectorAll("form").map((form) => ({
      id: form.getAttribute("id"),
      action: form.getAttribute("action"),
      method: form.getAttribute("method") || "GET",
      inputs: form
        .querySelectorAll("input, select, textarea")
        .map((input) => ({
          name: input.getAttribute("name"),
          type: input.getAttribute("type"),
          placeholder: input.getAttribute("placeholder"),
        })),
    }));

    result.data.forms = forms;
  }

  if (format === "markdown") {
    return formatAsMarkdown(result);
  } else if (format === "html") {
    return htmlContent;
  }

  return result;
}

function formatAsMarkdown(data: any): string {
  let md = `# Scraped Content\n\n`;
  md += `**URL:** ${data.url}\n`;
  md += `**Timestamp:** ${data.timestamp}\n\n`;

  if (data.data.text && data.data.text.length > 0) {
    md += `## Text Content\n\n`;
    data.data.text.forEach((text: string) => {
      md += `- ${text}\n`;
    });
    md += "\n";
  }

  if (data.data.links && data.data.links.length > 0) {
    md += `## Links\n\n`;
    data.data.links.forEach((link: any) => {
      md += `- [${link.text}](${link.href})\n`;
    });
    md += "\n";
  }

  return md;
}
