import { chromium } from "playwright";
import fs from "fs";

const browser = await chromium.launch({ headless: false });

const context = await browser.newContext();
const page = await context.newPage();

await page.goto("https://www.nemlig.com");

console.log("👉 Log ind manuelt – jeg venter...");

// vent til du er på forsiden efter login
await page.waitForURL("https://www.nemlig.com/");

await context.storageState({ path: "nemlig.json" });

console.log("✅ Session gemt i nemlig.json");

await browser.close();
