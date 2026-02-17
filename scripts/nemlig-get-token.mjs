import { chromium } from "playwright";
import fs from "fs";

const browser = await chromium.launch();
const context = await browser.newContext({
  storageState: "nemlig.json",
});

const page = await context.newPage();

let token = null;

page.on("request", (req) => {
  const auth = req.headers()["authorization"];
  if (auth && auth.startsWith("Bearer ")) {
    token = auth.replace("Bearer ", "");
  }
});

await page.goto("https://www.nemlig.com");

await page.waitForTimeout(5000);

if (!token) {
  console.error("❌ Token ikke fundet");
  process.exit(1);
}

fs.writeFileSync("nemlig-token.txt", token);

console.log("✅ Token gemt i nemlig-token.txt");

await browser.close();