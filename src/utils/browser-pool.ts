import { Browser, BrowserContext, Page, chromium } from "playwright";

/**
 * Simple browser pool for MCP Playwright server
 * Reuses browser instance across requests
 */
export class BrowserPool {
  private browser: Browser | null = null;
  private contexts: Map<string, BrowserContext> = new Map();
  private pages: Map<string, Page> = new Map();

  async getBrowser(): Promise<Browser> {
    if (!this.browser) {
      this.browser = await chromium.launch({ headless: true });
    }
    return this.browser;
  }

  async getPage(sessionId: string = "default"): Promise<Page> {
    if (this.pages.has(sessionId)) {
      return this.pages.get(sessionId)!;
    }

    const browser = await this.getBrowser();
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    });

    const page = await context.newPage();

    this.contexts.set(sessionId, context);
    this.pages.set(sessionId, page);

    return page;
  }

  async closePage(sessionId: string = "default"): Promise<void> {
    const page = this.pages.get(sessionId);
    if (page) {
      await page.close();
      this.pages.delete(sessionId);
    }

    const context = this.contexts.get(sessionId);
    if (context) {
      await context.close();
      this.contexts.delete(sessionId);
    }
  }

  async closeAll(): Promise<void> {
    for (const page of this.pages.values()) {
      await page.close();
    }
    for (const context of this.contexts.values()) {
      await context.close();
    }
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  getCacheKey(url: string): string {
    return Buffer.from(url).toString("base64").slice(0, 32);
  }
}

export const browserPool = new BrowserPool();
