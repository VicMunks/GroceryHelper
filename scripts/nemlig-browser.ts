import { chromium, BrowserContext, Page } from "playwright";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROFILE_PATH = path.join(__dirname, "../nemlig-profile");

export async function getNemligPage(): Promise<{
  context: BrowserContext;
  page: Page;
}> {
  const context = await chromium.launchPersistentContext(PROFILE_PATH, {
    headless: true,
  });

  const page = context.pages()[0] ?? (await context.newPage());

  return { context, page };
}
