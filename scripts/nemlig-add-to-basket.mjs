import { chromium } from "playwright";

(async () => {
  // Connect til din allerede-åbne Chrome
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");

  const context = browser.contexts()[0];
  const page = context.pages()[0] || await context.newPage();

  console.log("✅ Connected to Chrome");

  // Gå til nemlig (hvis ikke allerede)
  await page.goto("https://www.nemlig.com");

  // Vent lidt så siden er klar
  await page.waitForTimeout(3000);

  console.log("👉 Adding product to basket…");

  // Produkt id (laktosefri minimælk)
  const productId = "5031862";

  await page.evaluate(async (productId) => {
    await fetch("https://www.nemlig.com/webapi/basket/AddToBasket", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        ProductId: productId,
        quantity: 1,
        AffectPartialQuantity: false,
        disableQuantityValidation: false
      })
    });
  }, productId);

  console.log("🛒 Produkt tilføjet!");

})();
