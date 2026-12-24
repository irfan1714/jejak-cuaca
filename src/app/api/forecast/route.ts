import { NextRequest, NextResponse } from 'next/server';
import { getDestinationById } from '@/data/destinations';
import { fetchMountainForecast } from '@/lib/weather';
import type { ElevationTarget } from '@/types/trip';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const destinationId = searchParams.get('mountainId') ?? searchParams.get('id') ?? 'prau';
  const rawTarget = searchParams.get('target');
  const target: ElevationTarget = rawTarget === 'summit' ? 'summit' : 'camp';

  const destination = getDestinationById(destinationId);

  try {
    const forecast = await fetchMountainForecast(destination, target);
    return NextResponse.json(forecast, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal memuat ramalan cuaca';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
