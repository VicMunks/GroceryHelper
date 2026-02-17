export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getNemligPage } from "../../../../../scripts/nemlig-browser";

export async function POST(req: Request) {
  const { productId, quantity } = await req.json();

  const { page, context } = await getNemligPage();

  const result = await page.evaluate(
    async ({ productId, quantity }) => {
      const res = await fetch("/webapi/basket/AddToBasket", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          ProductId: productId,
          quantity,
          AffectPartialQuantity: false,
          disableQuantityValidation: false,
        }),
      });

      return await res.json();
    },
    { productId, quantity }
  );

  await context.close();

  return NextResponse.json(result);
}
