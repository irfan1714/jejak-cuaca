import { BEACHES } from '@/data/beaches';
import { MOUNTAINS } from '@/data/mountains';
import type { ActivityType, MountainDestination } from '@/types/trip';

export const ALL_DESTINATIONS: MountainDestination[] = [...MOUNTAINS, ...BEACHES];

export function getDestinationsByActivity(activity: ActivityType): MountainDestination[] {
  return activity === 'beach_camp' ? BEACHES : MOUNTAINS;
}

export function getDestinationById(id: string): MountainDestination {
  return ALL_DESTINATIONS.find((item) => item.id === id) ?? MOUNTAINS[0];
}

export function getRegionsForActivity(activity: ActivityType): string[] {
  const list = getDestinationsByActivity(activity);
  const unique = Array.from(new Set(list.map((d) => d.region)));
  return ['Semua Wilayah', ...unique];
}
