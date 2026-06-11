import { lookupCityCoordinates } from "@/data/city-coordinates";

export interface GeocodeResult {
  lat: number;
  lng: number;
  label: string;
  source: "builtin" | "nominatim";
}

export async function geocodeCity(query: string): Promise<GeocodeResult | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const builtin = lookupCityCoordinates(trimmed);
  if (builtin) {
    return { lat: builtin.lat, lng: builtin.lng, label: builtin.label, source: "builtin" };
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", `${trimmed}, 中国`);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");

    const res = await fetch(url.toString(), {
      headers: { "Accept-Language": "zh-CN", "User-Agent": "AI-Architect-Map/1.0" },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as { lat: string; lon: string }[];
    if (!data[0]) return null;

    return {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
      label: trimmed,
      source: "nominatim",
    };
  } catch {
    return null;
  }
}

export function parseMemberIdFromInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/member\/([a-f0-9-]+)/i);
  if (urlMatch) return urlMatch[1];

  if (/^[a-f0-9-]{36}$/i.test(trimmed)) return trimmed;

  return null;
}
