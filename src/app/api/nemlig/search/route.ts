import { NextResponse } from "next/server";

export async function GET() {
  const query = "mælk";

  const url =
    "https://webapi.prod.knl.nemlig.it/searchgateway/api/search" +
    "?query=" + encodeURIComponent(query) +
    "&take=5" +
    "&skip=0" +
    "&recipeCount=0" +
    "&deliveryZoneId=1" +
    "&includeFavorites=0" +
    "&timeslotUtc=2026012500-300-600" +
    "&TimeSlotId=2171513";

  const token = process.env.NEMLIG_TOKEN;

  if (!token) {
    return NextResponse.json(
      { error: "Missing NEMLIG_TOKEN" },
      { status: 500 }
    );
  }

  const res = await fetch(url, {
    headers: {
      accept: "application/json",
      authorization: `Bearer ${token}`,
      origin: "https://www.nemlig.com",
      referer: "https://www.nemlig.com/",
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    },
    cache: "no-store",
  });

    const contentType = res.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
        const text = await res.text();

        return NextResponse.json(
            {
            status: res.status,
            error: "Non-JSON response from Nemlig",
            body: text,
            },
            { status: 500 }
        );
    }

    const data = await res.json();

    return NextResponse.json({
        status: res.status,
        products: data.Products?.Products ?? [],
    });

}
