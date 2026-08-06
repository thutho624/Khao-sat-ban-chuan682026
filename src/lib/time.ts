import { BusinessHoursState } from '../types/feedback';

export function getVietnamTimeParts(customDate?: Date): {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedDate: string;
  formattedTime: string;
} {
  const date = customDate || new Date();
  
  const formatter = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const partMap: Record<string, string> = {};
  parts.forEach((p) => {
    partMap[p.type] = p.value;
  });

  const year = parseInt(partMap.year || '2026', 10);
  const month = parseInt(partMap.month || '1', 10);
  const day = parseInt(partMap.day || '1', 10);
  const hours = parseInt(partMap.hour || '0', 10);
  const minutes = parseInt(partMap.minute || '0', 10);
  const seconds = parseInt(partMap.second || '0', 10);

  const pad = (n: number) => n.toString().padStart(2, '0');
  const formattedDate = `${pad(day)}/${pad(month)}/${year}`;
  const formattedTime = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  return {
    year,
    month,
    day,
    hours,
    minutes,
    seconds,
    formattedDate,
    formattedTime,
  };
}

export function checkBusinessHours(customDate?: Date): BusinessHoursState {
  const timeParts = getVietnamTimeParts(customDate);
  const { hours, minutes, formattedDate, formattedTime } = timeParts;

  const currentMinutes = hours * 60 + minutes;

  const morningStart = 7 * 60; // 07:00
  const morningEnd = 12 * 60;  // 12:00

  const afternoonStart = 13 * 60 + 30; // 13:30
  const afternoonEnd = 17 * 60;         // 17:00

  const isMorningSession = currentMinutes >= morningStart && currentMinutes < morningEnd;
  const isAfternoonSession = currentMinutes >= afternoonStart && currentMinutes < afternoonEnd;

  const isBusinessHours = isMorningSession || isAfternoonSession;

  let currentSession: 'morning' | 'afternoon' | 'closed' = 'closed';
  let message = '';

  if (isMorningSession) {
    currentSession = 'morning';
    message = 'Đang trong giờ làm việc buổi sáng (07:00 - 12:00)';
  } else if (isAfternoonSession) {
    currentSession = 'afternoon';
    message = 'Đang trong giờ làm việc buổi chiều (13:30 - 17:00)';
  } else {
    currentSession = 'closed';
    message = 'Hiện không nằm trong thời gian tiếp nhận khảo sát. Kính mời Quý công dân thực hiện đánh giá vào giờ hành chính (07:00–12:00 và 13:30–17:00). Xin trân trọng cảm ơn!';
  }

  return {
    isBusinessHours,
    currentSession,
    message,
    currentTimeFormatted: `${formattedDate} ${formattedTime}`,
    timezone: 'Asia/Ho_Chi_Minh',
  };
}

export function formatVNTimestamp(date: Date = new Date()): string {
  const parts = getVietnamTimeParts(date);
  return `${parts.formattedDate} ${parts.formattedTime}`;
}
