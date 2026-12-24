import type { NationalHoliday } from '@/types/trip';

/**
 * Kalender Hari Libur Nasional & Cuti Bersama Indonesia (2026–2027)
 * Digunakan untuk mendeteksi tanggal merah dan peluang Long Weekend secara instan.
 */
export const INDONESIA_HOLIDAYS: NationalHoliday[] = [
  // 2026
  { date: '2026-01-01', name: 'Tahun Baru 2026 Masehi', type: 'libur_nasional' },
  { date: '2026-01-16', name: 'Isra Mikraj Nabi Muhammad SAW', type: 'libur_nasional' },
  { date: '2026-02-16', name: 'Cuti Bersama Tahun Baru Imlek', type: 'cuti_bersama' },
  { date: '2026-02-17', name: 'Tahun Baru Imlek 2577 Kongzili', type: 'libur_nasional' },
  { date: '2026-03-18', name: 'Cuti Bersama Hari Suci Nyepi', type: 'cuti_bersama' },
  { date: '2026-03-19', name: 'Hari Suci Nyepi (Tahun Baru Saka 1948)', type: 'libur_nasional' },
  { date: '2026-03-20', name: 'Cuti Bersama Idul Fitri 1447 H', type: 'cuti_bersama' },
  { date: '2026-03-21', name: 'Hari Raya Idul Fitri 1447 H', type: 'libur_nasional' },
  { date: '2026-03-22', name: 'Hari Raya Idul Fitri 1447 H', type: 'libur_nasional' },
  { date: '2026-03-23', name: 'Cuti Bersama Idul Fitri 1447 H', type: 'cuti_bersama' },
  { date: '2026-03-24', name: 'Cuti Bersama Idul Fitri 1447 H', type: 'cuti_bersama' },
  { date: '2026-04-03', name: 'Wafat Yesus Kristus', type: 'libur_nasional' },
  { date: '2026-04-05', name: 'Kebangkitan Yesus Kristus (Paskah)', type: 'libur_nasional' },
  { date: '2026-05-01', name: 'Hari Buruh Internasional', type: 'libur_nasional' },
  { date: '2026-05-14', name: 'Kenaikan Yesus Kristus', type: 'libur_nasional' },
  { date: '2026-05-15', name: 'Cuti Bersama Kenaikan Yesus Kristus', type: 'cuti_bersama' },
  { date: '2026-05-27', name: 'Hari Raya Idul Adha 1447 H', type: 'libur_nasional' },
  { date: '2026-05-28', name: 'Cuti Bersama Idul Adha 1447 H', type: 'cuti_bersama' },
  { date: '2026-05-31', name: 'Hari Raya Waisak 2570 BE', type: 'libur_nasional' },
  { date: '2026-06-01', name: 'Hari Lahir Pancasila', type: 'libur_nasional' },
  { date: '2026-06-16', name: '1 Muharam Tahun Baru Islam 1448 H', type: 'libur_nasional' },
  { date: '2026-08-17', name: 'Hari Kemerdekaan Republik Indonesia', type: 'libur_nasional' },
  { date: '2026-08-25', name: 'Maulid Nabi Muhammad SAW', type: 'libur_nasional' },
  { date: '2026-12-24', name: 'Cuti Bersama Kelahiran Yesus Kristus', type: 'cuti_bersama' },
  { date: '2026-12-25', name: 'Hari Raya Natal', type: 'libur_nasional' },

  // 2027
  { date: '2027-01-01', name: 'Tahun Baru 2027 Masehi', type: 'libur_nasional' },
  { date: '2027-01-05', name: 'Isra Mikraj Nabi Muhammad SAW', type: 'libur_nasional' },
  { date: '2027-02-06', name: 'Tahun Baru Imlek 2578 Kongzili', type: 'libur_nasional' },
  { date: '2027-03-08', name: 'Hari Suci Nyepi (Tahun Baru Saka 1949)', type: 'libur_nasional' },
  { date: '2027-03-10', name: 'Hari Raya Idul Fitri 1448 H', type: 'libur_nasional' },
  { date: '2027-03-11', name: 'Hari Raya Idul Fitri 1448 H', type: 'libur_nasional' },
  { date: '2027-03-26', name: 'Wafat Yesus Kristus', type: 'libur_nasional' },
  { date: '2027-05-01', name: 'Hari Buruh Internasional', type: 'libur_nasional' },
  { date: '2027-05-06', name: 'Kenaikan Yesus Kristus', type: 'libur_nasional' },
  { date: '2027-05-17', name: 'Hari Raya Idul Adha 1448 H', type: 'libur_nasional' },
  { date: '2027-05-20', name: 'Hari Raya Waisak 2571 BE', type: 'libur_nasional' },
  { date: '2027-06-01', name: 'Hari Lahir Pancasila', type: 'libur_nasional' },
  { date: '2027-06-06', name: '1 Muharam Tahun Baru Islam 1449 H', type: 'libur_nasional' },
  { date: '2027-08-17', name: 'Hari Kemerdekaan Republik Indonesia', type: 'libur_nasional' },
  { date: '2027-08-15', name: 'Maulid Nabi Muhammad SAW', type: 'libur_nasional' },
  { date: '2027-12-25', name: 'Hari Raya Natal', type: 'libur_nasional' },
];

const HOLIDAY_MAP = new Map<string, NationalHoliday>(
  INDONESIA_HOLIDAYS.map((holiday) => [holiday.date, holiday]),
);

export function getHolidayByDate(isoDate: string): NationalHoliday | null {
  return HOLIDAY_MAP.get(isoDate) ?? null;
}

function addDays(isoDate: string, delta: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function isOffDay(isoDate: string): boolean {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dow === 0 || dow === 6 || HOLIDAY_MAP.has(isoDate);
}

/**
 * Mendeteksi apakah sebuah tanggal merupakan bagian dari rangkaian Long Weekend
 * (minimal 3 hari libur/akhir pekan beruntun yang mencakup setidaknya satu tanggal merah/cuti bersama).
 */
export function getLongWeekendInfo(isoDate: string): { isLongWeekend: boolean; label?: string } {
  if (!isOffDay(isoDate)) {
    return { isLongWeekend: false };
  }

  let start = isoDate;
  while (isOffDay(addDays(start, -1))) {
    start = addDays(start, -1);
  }

  let end = isoDate;
  while (isOffDay(addDays(end, 1))) {
    end = addDays(end, 1);
  }

  const streak: string[] = [];
  let cursor = start;
  while (cursor <= end) {
    streak.push(cursor);
    cursor = addDays(cursor, 1);
  }

  const holidayNames = streak
    .map((date) => HOLIDAY_MAP.get(date)?.name)
    .filter((name): name is string => Boolean(name));

  if (streak.length >= 3 && holidayNames.length > 0) {
    const primaryHoliday = holidayNames[0];
    return {
      isLongWeekend: true,
      label: `Long Weekend ${streak.length} Hari (${primaryHoliday})`,
    };
  }

  return { isLongWeekend: false };
}
