import { getNemligContext } from "./nemlig-browser.mjs";

const context = await getNemligContext();
const page = await context.newPage();

await page.goto("https://www.nemlig.com");

console.log("Log ind hvis nødvendigt – luk browser når færdig");
