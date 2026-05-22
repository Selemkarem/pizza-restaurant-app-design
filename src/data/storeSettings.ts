// === Working Hours and Store Settings ===

export interface DaySchedule {
  day: string;
  dayKey: 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
  isOpen: boolean;
  openTime: string; // "HH:MM" 24-hour
  closeTime: string; // "HH:MM" 24-hour (can be next day if crosses midnight)
}

export interface StoreSettings {
  isManuallyOpen: boolean; // master switch (admin can force-close)
  workingHours: DaySchedule[];
}

// Default schedule (open 11 AM - 2:50 AM next day, every day)
export const defaultStoreSettings: StoreSettings = {
  isManuallyOpen: true,
  workingHours: [
    { day: 'الأحد', dayKey: 'sun', isOpen: true, openTime: '11:00', closeTime: '02:50' },
    { day: 'الإثنين', dayKey: 'mon', isOpen: true, openTime: '11:00', closeTime: '02:50' },
    { day: 'الثلاثاء', dayKey: 'tue', isOpen: true, openTime: '11:00', closeTime: '02:50' },
    { day: 'الأربعاء', dayKey: 'wed', isOpen: true, openTime: '11:00', closeTime: '02:50' },
    { day: 'الخميس', dayKey: 'thu', isOpen: true, openTime: '11:00', closeTime: '03:30' },
    { day: 'الجمعة', dayKey: 'fri', isOpen: true, openTime: '13:00', closeTime: '03:30' },
    { day: 'السبت', dayKey: 'sat', isOpen: true, openTime: '11:00', closeTime: '02:50' },
  ],
};

// Convert HH:MM to minutes since midnight
function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

// Get current day key based on JS getDay()
const dayKeys: DaySchedule['dayKey'][] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export interface StoreStatus {
  isOpen: boolean;
  todaySchedule?: DaySchedule;
  nextOpenInfo?: string; // e.g. "يفتح غداً 11:00 ص"
  message: string;
}

export function getStoreStatus(settings: StoreSettings): StoreStatus {
  // If admin force-closed
  if (!settings.isManuallyOpen) {
    return {
      isOpen: false,
      message: 'المطعم مغلق حالياً (إغلاق إداري مؤقت)',
    };
  }

  const now = new Date();
  const currentDayKey = dayKeys[now.getDay()];
  const todaySchedule = settings.workingHours.find((s) => s.dayKey === currentDayKey);

  if (!todaySchedule || !todaySchedule.isOpen) {
    // Find next open day
    let nextOpenDay: DaySchedule | undefined;
    for (let i = 1; i <= 7; i++) {
      const checkDay = dayKeys[(now.getDay() + i) % 7];
      const schedule = settings.workingHours.find((s) => s.dayKey === checkDay);
      if (schedule?.isOpen) {
        nextOpenDay = schedule;
        break;
      }
    }
    return {
      isOpen: false,
      todaySchedule,
      message: `المطعم مغلق اليوم. ${nextOpenDay ? `يفتح ${nextOpenDay.day} الساعة ${nextOpenDay.openTime}` : ''}`,
    };
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openMin = timeToMinutes(todaySchedule.openTime);
  let closeMin = timeToMinutes(todaySchedule.closeTime);

  // If close time is past midnight (e.g. 02:50), add 24h
  if (closeMin < openMin) closeMin += 24 * 60;

  // Check if past midnight on previous day's late shift (e.g. it's 01:30 AM, yesterday's shift)
  const yesterdayKey = dayKeys[(now.getDay() + 6) % 7];
  const yesterdaySchedule = settings.workingHours.find((s) => s.dayKey === yesterdayKey);
  if (yesterdaySchedule?.isOpen) {
    const yClose = timeToMinutes(yesterdaySchedule.closeTime);
    const yOpen = timeToMinutes(yesterdaySchedule.openTime);
    // If yesterday closed past midnight (closeTime < openTime), check if we're still in that window
    if (yClose < yOpen && currentMinutes < yClose) {
      return {
        isOpen: true,
        todaySchedule: yesterdaySchedule,
        message: `المطعم مفتوح حتى الساعة ${yesterdaySchedule.closeTime} ص`,
      };
    }
  }

  // Convert current time for comparison (if we crossed midnight in today's shift)
  const adjustedCurrent = currentMinutes >= openMin ? currentMinutes : currentMinutes + 24 * 60;

  const isOpen = adjustedCurrent >= openMin && adjustedCurrent < closeMin;

  if (isOpen) {
    return {
      isOpen: true,
      todaySchedule,
      message: `المطعم مفتوح من ${todaySchedule.openTime} حتى ${todaySchedule.closeTime} ${closeMin > 24 * 60 ? 'ص' : ''}`,
    };
  } else {
    // Closed - decide if before opening or after closing
    if (currentMinutes < openMin) {
      return {
        isOpen: false,
        todaySchedule,
        message: `المطعم مفتوح من ${todaySchedule.openTime} حتى ${todaySchedule.closeTime}. لا تتردد في وضع الطلب للمستقبل.`,
      };
    } else {
      return {
        isOpen: false,
        todaySchedule,
        message: `المطعم مغلق الآن. يفتح غداً الساعة ${todaySchedule.openTime}`,
      };
    }
  }
}

// Format time for display (24h to 12h with AM/PM in Arabic)
export function formatTime12h(time24: string): string {
  const [h, m] = time24.split(':').map(Number);
  const ampm = h >= 12 ? 'م' : 'ص';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${ampm}`;
}
