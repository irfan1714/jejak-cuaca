import { NextRequest, NextResponse } from 'next/server';
import { fetchWeekendFinder } from '@/lib/weather';
import type { ActivityType } from '@/types/trip';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get('region') ?? 'Semua Wilayah';
  const rawActivity = searchParams.get('activity');
  const activity: ActivityType = rawActivity === 'beach_camp' ? 'beach_camp' : 'hiking';

  try {
    const result = await fetchWeekendFinder(region, activity);
    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal memindai cuaca akhir pekan';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
