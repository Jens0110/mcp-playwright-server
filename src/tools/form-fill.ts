import { browserPool } from "../utils/browser-pool.js";

export async function formFill(params: {
  session_id?: string;
  selectors: {
    [key: string]: string;
  };
  submit_selector?: string;
  wait_for_navigation?: boolean;
}): Promise<{
  success: boolean;
  filled_fields: string[];
  submitted: boolean;
  new_url?: string;
  timestamp: string;
}> {
  const {
    session_id = "default",
    selectors,
    submit_selector,
    wait_for_navigation = false,
  } = params;

  if (!selectors || Object.keys(selectors).length === 0) {
    throw new Error("selectors object must contain at least one field");
  }

  const page = await browserPool.getPage(session_id);
  const filled_fields: string[] = [];

  // Fill form fields
  for (const [selector, value] of Object.entries(selectors)) {
    try {
      await page.fill(selector, String(value));
      filled_fields.push(selector);
    } catch (error) {
      throw new Error(`Failed to fill ${selector}: ${error}`);
    }
  }

  let submitted = false;
  let new_url: string | undefined;

  // Submit form if selector provided
  if (submit_selector) {
    try {
      if (wait_for_navigation) {
        await Promise.all([
          page.waitForNavigation(),
          page.click(submit_selector),
        ]);
        new_url = page.url();
      } else {
        await page.click(submit_selector);
      }
      submitted = true;
    } catch (error) {
      throw new Error(`Failed to submit form: ${error}`);
    }
  }

  return {
    success: true,
    filled_fields,
    submitted,
    new_url,
    timestamp: new Date().toISOString(),
  };
}
