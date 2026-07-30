import { MCPServer, Tool } from "@anthropic-sdks/mcp";
import { navigate } from "./tools/navigate.js";
import { screenshot } from "./tools/screenshot.js";
import { scrape } from "./tools/scrape.js";
import { formFill } from "./tools/form-fill.js";
import { pdf } from "./tools/pdf.js";
import { browserPool } from "./utils/browser-pool.js";

const server = new MCPServer({
  name: "mcp-playwright-server",
  version: "1.0.0",
});

// Tool: Navigate
server.tool(
  "playwright_navigate",
  "Navigate to a URL and wait for page to load",
  {
    url: { type: "string", description: "URL to navigate to (must start with http/https)" },
    timeout: {
      type: "number",
      description: "Timeout in milliseconds (default: 30000)",
    },
    session_id: {
      type: "string",
      description: "Session ID for browser context (default: 'default')",
    },
  } as any,
  async (params: any) => navigate(params)
);

// Tool: Screenshot
server.tool(
  "playwright_screenshot",
  "Take a screenshot of current page",
  {
    session_id: {
      type: "string",
      description: "Session ID for browser context (default: 'default')",
    },
    filename: {
      type: "string",
      description: "Filename for screenshot (default: auto-generated)",
    },
    full_page: {
      type: "boolean",
      description: "Capture full page including overflow (default: false)",
    },
  } as any,
  async (params: any) => screenshot(params)
);

// Tool: Scrape
server.tool(
  "playwright_scrape",
  "Scrape content from current page",
  {
    session_id: {
      type: "string",
      description: "Session ID for browser context (default: 'default')",
    },
    selector: {
      type: "string",
      description: "CSS selector to target (optional)",
    },
    extract_text: {
      type: "boolean",
      description: "Extract text content (default: true)",
    },
    extract_links: {
      type: "boolean",
      description: "Extract links (default: true)",
    },
    extract_images: {
      type: "boolean",
      description: "Extract image URLs (default: false)",
    },
    extract_forms: {
      type: "boolean",
      description: "Extract form data (default: false)",
    },
    format: {
      type: "string",
      description: "Output format: json|markdown|html (default: json)",
    },
  } as any,
  async (params: any) => scrape(params)
);

// Tool: Form Fill
server.tool(
  "playwright_form_fill",
  "Fill and submit a form on current page",
  {
    session_id: {
      type: "string",
      description: "Session ID for browser context (default: 'default')",
    },
    selectors: {
      type: "object",
      description: "Object mapping CSS selectors to values (required)",
    },
    submit_selector: {
      type: "string",
      description: "CSS selector for submit button (optional)",
    },
    wait_for_navigation: {
      type: "boolean",
      description: "Wait for page navigation after submit (default: false)",
    },
  } as any,
  async (params: any) => formFill(params)
);

// Tool: PDF
server.tool(
  "playwright_pdf",
  "Generate PDF from current page",
  {
    session_id: {
      type: "string",
      description: "Session ID for browser context (default: 'default')",
    },
    filename: {
      type: "string",
      description: "Filename for PDF (default: auto-generated)",
    },
    format: {
      type: "string",
      description: "Paper format: A4|Letter (default: A4)",
    },
    margin: {
      type: "object",
      description: "Margin object {top, right, bottom, left} in cm/mm/in",
    },
  } as any,
  async (params: any) => pdf(params)
);

// Health check
server.tool(
  "playwright_health",
  "Check MCP server health",
  {} as any,
  async () => ({
    status: "ok",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  })
);

// Cleanup handler
process.on("SIGINT", async () => {
  console.log("Shutting down browser pool...");
  await browserPool.closeAll();
  process.exit(0);
});

// Start server
server.start().catch(console.error);

console.log("🎭 MCP Playwright Server started");
console.log("Available tools:");
console.log("  - playwright_navigate: Navigate to URL");
console.log("  - playwright_screenshot: Take screenshot");
console.log("  - playwright_scrape: Scrape page content");
console.log("  - playwright_form_fill: Fill & submit forms");
console.log("  - playwright_pdf: Generate PDF");
console.log("  - playwright_health: Health check");
