import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const FEED_URL      = "https://export.maxposter.ru/dealer-export/1983-38233.xml";
const TARGET_DEALER = "Прагматика Лада Парнас";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

/** Extract first text value of a tag from a raw XML string chunk */
function tag(xml: string, tagName: string): string {
  const re = new RegExp(`<${tagName}(?:[^>]*)>([^<]*)</${tagName}>`, "i");
  return xml.match(re)?.[1]?.trim() ?? "";
}

/** Extract all values of a repeated tag */
function tags(xml: string, tagName: string): string[] {
  const re = new RegExp(`<${tagName}(?:[^>]*)>([^<]*)</${tagName}>`, "gi");
  const result: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null) {
    const v = m[1].trim();
    if (v) result.push(v);
  }
  return result;
}

function num(v: string): number {
  return parseFloat(v) || 0;
}

/** Split the full XML into per-vehicle chunks */
function splitVehicles(xml: string): string[] {
  const chunks: string[] = [];
  const open  = /<vehicle>/gi;
  const close = /<\/vehicle>/gi;
  let m: RegExpExecArray | null;
  while ((m = open.exec(xml)) !== null) {
    const start = m.index;
    close.lastIndex = start;
    const end = close.exec(xml);
    if (!end) break;
    chunks.push(xml.slice(start, end.index + "</vehicle>".length));
    open.lastIndex = end.index;
  }
  return chunks;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const res = await fetch(FEED_URL, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; DealerBot/1.0)" },
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) {
      return new Response(JSON.stringify({ error: `Upstream ${res.status}` }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const xmlText = await res.text();
    const vehicles = splitVehicles(xmlText);
    const cars = [];

    for (const v of vehicles) {
      const dealer = tag(v, "dealer");
      if (dealer !== TARGET_DEALER) continue;

      const price = num(tag(v, "price"));
      if (price === 0) continue;

      // Extract photos block then individual photo tags
      const photosBlockMatch = v.match(/<photos>([\s\S]*?)<\/photos>/i);
      const carPhotos = photosBlockMatch ? tags(photosBlockMatch[1], "photo") : [];
      if (carPhotos.length === 0) continue;

      cars.push({
        id:               tag(v, "id") || tag(v, "unique_id") || String(Math.random()),
        brand:            tag(v, "brand") || tag(v, "mark"),
        model:            tag(v, "model") || tag(v, "folder"),
        modification:     tag(v, "modification") || tag(v, "complectation_name"),
        year:             num(tag(v, "year")),
        price,
        engineVolume:     num(tag(v, "engine_volume") || tag(v, "engine_capacity")),
        enginePower:      num(tag(v, "engine_power") || tag(v, "power")),
        fuelType:         tag(v, "fuel_type") || tag(v, "fuel"),
        transmission:     tag(v, "gearbox") || tag(v, "transmission"),
        drive:            tag(v, "drive") || tag(v, "drive_type"),
        bodyType:         tag(v, "bodyConfiguration") || tag(v, "body_type") || tag(v, "body"),
        color:            tag(v, "color") || tag(v, "color_name"),
        colorHex:         tag(v, "color_hex"),
        mileage:          num(tag(v, "run") || tag(v, "mileage")),
        vin:              tag(v, "vin") || tag(v, "VIN"),
        photos:           carPhotos,
        dealer,
        tradeinDiscount:  num(tag(v, "tradeinDiscount") || tag(v, "tradein_discount")),
        creditDiscount:   num(tag(v, "creditDiscount") || tag(v, "credit_discount")),
        insuranceDiscount: num(tag(v, "insuranceDiscount") || tag(v, "insurance_discount")),
        description:      tag(v, "description") || tag(v, "comment"),
        complectation:    tag(v, "complectation") || tag(v, "complectation_name"),
      });
    }

    return new Response(JSON.stringify(cars), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
