import { MountainPlannerApp } from '@/components/MountainPlannerApp';
import { getDestinationById } from '@/data/destinations';
import { fetchMountainForecast, fetchWeekendFinder } from '@/lib/weather';

export const revalidate = 1800; // Refresh server cache every 30 minutes

export default async function HomePage() {
  const defaultMountain = getDestinationById('prau');
  const defaultBeach = getDestinationById('pantai-menganti');

  const [
    initialMountainForecast,
    initialBeachForecast,
    initialMountainWeekendFinder,
    initialBeachWeekendFinder,
  ] = await Promise.all([
    fetchMountainForecast(defaultMountain, 'camp').catch(() => null),
    fetchMountainForecast(defaultBeach, 'camp').catch(() => null),
    fetchWeekendFinder('Semua Wilayah', 'hiking').catch(() => null),
    fetchWeekendFinder('Semua Wilayah', 'beach_camp').catch(() => null),
  ]);

  return (
    <MountainPlannerApp
      initialMountainForecast={initialMountainForecast}
      initialBeachForecast={initialBeachForecast}
      initialMountainWeekendFinder={initialMountainWeekendFinder}
      initialBeachWeekendFinder={initialBeachWeekendFinder}
    />
  );
}
