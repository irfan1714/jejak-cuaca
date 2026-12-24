import { NextRequest, NextResponse } from 'next/server';
import { fetchWeekendFinder } from '@/lib/weather';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get('region') ?? 'Semua Wilayah';

  try {
    const result = await fetchWeekendFinder(region);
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
