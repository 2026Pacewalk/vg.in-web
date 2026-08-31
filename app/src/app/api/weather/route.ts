/**
 * Wedding-day forecast, via Open-Meteo (free, no key, no attribution needed).
 *
 * Forecasts only run about sixteen days ahead, so for a wedding further out
 * this reports `available: false` rather than inventing a number — telling a
 * guest it will be sunny in four months would be worse than saying nothing.
 */
const WMO: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: 'i-sun' },
  1: { label: 'Mainly clear', icon: 'i-sun' },
  2: { label: 'Partly cloudy', icon: 'i-sun' },
  3: { label: 'Overcast', icon: 'i-globe' },
  45: { label: 'Fog', icon: 'i-globe' },
  48: { label: 'Freezing fog', icon: 'i-globe' },
  51: { label: 'Light drizzle', icon: 'i-leaf' },
  53: { label: 'Drizzle', icon: 'i-leaf' },
  55: { label: 'Heavy drizzle', icon: 'i-leaf' },
  61: { label: 'Light rain', icon: 'i-leaf' },
  63: { label: 'Rain', icon: 'i-leaf' },
  65: { label: 'Heavy rain', icon: 'i-leaf' },
  71: { label: 'Light snow', icon: 'i-globe' },
  73: { label: 'Snow', icon: 'i-globe' },
  75: { label: 'Heavy snow', icon: 'i-globe' },
  80: { label: 'Rain showers', icon: 'i-leaf' },
  81: { label: 'Rain showers', icon: 'i-leaf' },
  82: { label: 'Heavy showers', icon: 'i-leaf' },
  95: { label: 'Thunderstorm', icon: 'i-globe' },
  96: { label: 'Thunderstorm', icon: 'i-globe' },
  99: { label: 'Thunderstorm', icon: 'i-globe' },
};

export const revalidate = 3600; // an hourly forecast refresh is plenty

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get('lat'));
  const lon = Number(searchParams.get('lon'));
  const dateRaw = searchParams.get('date');

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !dateRaw) {
    return Response.json({ available: false }, { status: 400 });
  }

  const target = new Date(dateRaw);
  if (Number.isNaN(target.getTime())) {
    return Response.json({ available: false }, { status: 400 });
  }

  const days = Math.ceil((target.getTime() - Date.now()) / 86_400_000);
  if (days < 0 || days > 15) {
    // Outside the forecast horizon — say so plainly.
    return Response.json({ available: false, reason: 'out-of-range' });
  }

  const day = target.toISOString().slice(0, 10);
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&start_date=${day}&end_date=${day}`;

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return Response.json({ available: false });

    const json = await res.json();
    const code = json?.daily?.weather_code?.[0];
    const max = json?.daily?.temperature_2m_max?.[0];
    const min = json?.daily?.temperature_2m_min?.[0];

    if (code == null || max == null) return Response.json({ available: false });

    const w = WMO[code] ?? { label: 'Mixed', icon: 'i-globe' };
    return Response.json({ available: true, max, min, label: w.label, icon: w.icon });
  } catch {
    return Response.json({ available: false });
  }
}
