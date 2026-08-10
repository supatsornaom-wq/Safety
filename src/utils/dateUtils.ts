import { AccidentRecord } from '../types';

export const DEFAULT_SAFE_DAYS_START_DATE = '2026-01-01';
const STORAGE_KEY_START_DATE = 'SHE_SAFE_DAYS_START_DATE';

/**
 * Gets saved start date for safe working days calculation (defaults to 2026-01-01 / 1 มกราคม 2569)
 */
export const getSavedSafeDaysStartDate = (): string => {
  return localStorage.getItem(STORAGE_KEY_START_DATE) || DEFAULT_SAFE_DAYS_START_DATE;
};

/**
 * Sets custom start date for safe working days calculation
 */
export const setSavedSafeDaysStartDate = (dateStr: string): void => {
  if (dateStr) {
    localStorage.setItem(STORAGE_KEY_START_DATE, dateStr);
  } else {
    localStorage.removeItem(STORAGE_KEY_START_DATE);
  }
};

/**
 * Formats YYYY-MM-DD to Thai Date String (e.g. "1 มกราคม 2569" or "1 ม.ค. 69")
 */
export const formatThaiDate = (dateString: string, isShort = false): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const thaiShortMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];

  const day = date.getDate();
  const monthIdx = date.getMonth();
  const buddhistYear = date.getFullYear() + 543;

  if (isShort) {
    const shortYear = (buddhistYear % 100).toString().padStart(2, '0');
    return `${day} ${thaiShortMonths[monthIdx]} ${shortYear}`;
  }

  return `${day} ${thaiMonths[monthIdx]} ${buddhistYear}`;
};

export interface SafeWorkingDaysStats {
  startDateStr: string;
  startDateFormattedThai: string;
  startDateFormattedShort: string;
  todayFormattedShort: string;
  todayFormattedThai: string;
  daysSinceStart: number;
  currentSafeDays: number;
  maxSafeDays: number;
  hasLtiReset: boolean;
  latestLtiDateStr: string;
  latestLtiDateFormatted: string;
}

/**
 * Calculates safe working days statistics starting from 1 มกราคม 2569 (2026-01-01) or custom date until present
 */
export const calculateSafeWorkingDaysStats = (
  accidents: AccidentRecord[] = [],
  overrideStartDateStr?: string
): SafeWorkingDaysStats => {
  const startDateStr = overrideStartDateStr || getSavedSafeDaysStartDate();
  const [sYear, sMonth, sDay] = startDateStr.split('-').map(Number);
  const startDateObj = new Date(sYear, sMonth - 1, sDay);

  const now = new Date();
  const todayObj = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  // Days elapsed since start date (นับตั้งแต่ 1 ม.ค. 69 จนถึงปัจจุบัน)
  const diffMs = todayObj.getTime() - startDateObj.getTime();
  const daysSinceStart = Math.max(
    0,
    Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1
  );

  // Check for any LTI accidents occurring on or after start date
  const ltiAccidents = accidents.filter(
    (a) => a.severity === 'LTI' && a.date >= startDateStr
  );

  let currentSafeDays = daysSinceStart;
  let hasLtiReset = false;
  let latestLtiDateStr = '';
  let latestLtiDateFormatted = '';

  if (ltiAccidents.length > 0) {
    const sortedLti = [...ltiAccidents].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    latestLtiDateStr = sortedLti[0].date;
    const [lYear, lMonth, lDay] = latestLtiDateStr.split('-').map(Number);
    const ltiDateObj = new Date(lYear, lMonth - 1, lDay);

    const diffLtiMs = todayObj.getTime() - ltiDateObj.getTime();
    const daysSinceLti = Math.max(
      0,
      Math.floor(diffLtiMs / (1000 * 60 * 60 * 24))
    );

    currentSafeDays = daysSinceLti;
    hasLtiReset = true;
    latestLtiDateFormatted = formatThaiDate(latestLtiDateStr, true);
  }

  const maxSafeDays = Math.max(currentSafeDays, daysSinceStart, 365);

  return {
    startDateStr,
    startDateFormattedThai: formatThaiDate(startDateStr, false),
    startDateFormattedShort: formatThaiDate(startDateStr, true),
    todayFormattedShort: formatThaiDate(todayStr, true),
    todayFormattedThai: formatThaiDate(todayStr, false),
    daysSinceStart,
    currentSafeDays,
    maxSafeDays,
    hasLtiReset,
    latestLtiDateStr,
    latestLtiDateFormatted,
  };
};

/**
 * Checks if a given date or month string matches the active selectedMonth filter from the header.
 * selectedMonth can be 'ALL', 'YYYY' (e.g. '2026'), or 'YYYY-MM' (e.g. '2026-03').
 */
export const isDateMatchingSelection = (
  dateStr?: string,
  monthStr?: string,
  selectedMonth: string = 'ALL'
): boolean => {
  if (!selectedMonth || selectedMonth === 'ALL') return true;

  const target = dateStr || monthStr || '';
  if (!target) return true;

  const isYearOnly = selectedMonth.length === 4;
  const yearStr = selectedMonth.slice(0, 4);
  const buddhistYearStr = (parseInt(yearStr, 10) + 543).toString();

  if (isYearOnly) {
    return target.includes(yearStr) || target.includes(buddhistYearStr) || (monthStr ? monthStr.startsWith(yearStr) : false);
  }

  // selectedMonth is 'YYYY-MM', e.g. '2026-03'
  const targetMonthNum = selectedMonth.slice(5, 7); // '03'

  if (target.startsWith(selectedMonth)) return true;
  if (monthStr && monthStr === selectedMonth) return true;

  // Check Thai slash format DD/MM/YYYY or DD/MM/2569
  if (target.includes('/')) {
    const parts = target.split('/');
    if (parts.length === 3) {
      const m = parts[1].padStart(2, '0');
      const y = parts[2];
      return (y === yearStr || y === buddhistYearStr) && m === targetMonthNum;
    }
  }

  return false;
};

/**
 * Returns a human-readable Thai label for the selected month/year filter
 */
export const getFilterLabel = (selectedMonth: string = 'ALL'): string => {
  if (!selectedMonth || selectedMonth === 'ALL') {
    return 'แสดงข้อมูลภาพรวมทุกปี (2024 - 2026)';
  }

  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  if (selectedMonth.length === 4) {
    const yearAD = parseInt(selectedMonth, 10);
    const yearBE = yearAD + 543;
    return `แสดงข้อมูลปี ${yearBE} (${yearAD})`;
  }

  if (selectedMonth.includes('-')) {
    const [yearADStr, monthStr] = selectedMonth.split('-');
    const monthIdx = parseInt(monthStr, 10) - 1;
    const yearAD = parseInt(yearADStr, 10);
    const yearBE = yearAD + 543;
    const monthName = thaiMonths[monthIdx] || monthStr;
    return `แสดงข้อมูลเดือน ${monthName} ${yearBE} (${yearAD})`;
  }

  return 'แสดงข้อมูลตามเงื่อนไขที่เลือก';
};

export interface TimePeriodConfig {
  key: string;
  label: string;
  shortLabel: string;
  periodText: string;
  subLabel: string;
  color: string;
  badgeBg: string;
  barColor: string;
}

export const TIME_PERIOD_CONFIGS: TimePeriodConfig[] = [
  {
    key: '00:00-05:59',
    label: '00:00 - 05:59 น.',
    shortLabel: '00:00-05:59',
    periodText: '00:00 - 05:59 น. (รอบดึก/เช้าตรู่)',
    subLabel: 'รอบดึก / เช้าตรู่',
    color: '#8b5cf6',
    badgeBg: 'bg-purple-100 text-purple-800 border-purple-200',
    barColor: '#8b5cf6',
  },
  {
    key: '06:00-11:59',
    label: '06:00 - 11:59 น.',
    shortLabel: '06:00-11:59',
    periodText: '06:00 - 11:59 น. (ช่วงเช้า/สาย)',
    subLabel: 'ช่วงเช้า / สาย',
    color: '#0284c7',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
    barColor: '#0284c7',
  },
  {
    key: '12:00-17:59',
    label: '12:00 - 17:59 น.',
    shortLabel: '12:00-17:59',
    periodText: '12:00 - 17:59 น. (ช่วงบ่าย/เย็น)',
    subLabel: 'ช่วงบ่าย / เย็น',
    color: '#f59e0b',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
    barColor: '#f59e0b',
  },
  {
    key: '18:00-23:59',
    label: '18:00 - 23:59 น.',
    shortLabel: '18:00-23:59',
    periodText: '18:00 - 23:59 น. (ช่วงค่ำ/กลางคืน)',
    subLabel: 'ช่วงค่ำ / กลางคืน',
    color: '#f43f5e',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
    barColor: '#f43f5e',
  },
];

export const getTimePeriodKey = (timePeriod?: string, timeOfDay?: string): string => {
  if (timePeriod) {
    if (timePeriod.includes('00:00') || timePeriod.includes('05:59') || timePeriod.includes('ดึก')) return '00:00-05:59';
    if (timePeriod.includes('06:00') || timePeriod.includes('11:59') || timePeriod.includes('เช้า')) return '06:00-11:59';
    if (timePeriod.includes('12:00') || timePeriod.includes('17:59') || timePeriod.includes('บ่าย')) return '12:00-17:59';
    if (timePeriod.includes('18:00') || timePeriod.includes('23:59') || timePeriod.includes('ค่ำ') || timePeriod.includes('กลางคืน')) return '18:00-23:59';
  }
  if (timeOfDay && timeOfDay.includes(':')) {
    const parts = timeOfDay.split(':');
    const hour = parseInt(parts[0], 10);
    if (!isNaN(hour)) {
      if (hour >= 0 && hour < 6) return '00:00-05:59';
      if (hour >= 6 && hour < 12) return '06:00-11:59';
      if (hour >= 12 && hour < 18) return '12:00-17:59';
      if (hour >= 18 && hour <= 23) return '18:00-23:59';
    }
  }
  return '12:00-17:59';
};

