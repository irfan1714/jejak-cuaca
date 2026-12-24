import { MountainPlannerApp } from '@/components/MountainPlannerApp';
import { getMountainById } from '@/data/mountains';
import { fetchMountainForecast, fetchWeekendFinder } from '@/lib/weather';

export const revalidate = 1800; // Refresh server cache every 30 minutes

export default async function HomePage() {
  const defaultMountain = getMountainById('prau');

  const [initialForecast, initialWeekendFinder] = await Promise.all([
    fetchMountainForecast(defaultMountain, 'camp').catch(() => null),
    fetchWeekendFinder('Semua Wilayah').catch(() => null),
  ]);

  return (
    <MountainPlannerApp
      initialForecast={initialForecast}
      initialWeekendFinder={initialWeekendFinder}
    />
  );
}
