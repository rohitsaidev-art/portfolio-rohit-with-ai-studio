/**
 * Hyderabad Local Time (IST · Asia/Kolkata, UTC+5:30) formatting helpers (P2.10).
 * Pure Intl-based formatting with zero external dependencies.
 */

export const HYDERABAD_TIME_ZONE = 'Asia/Kolkata';

export interface HyderabadClockAngles {
  hour24: number;
  minute: number;
  second: number;
  hourDeg: number;
  minuteDeg: number;
  secondDeg: number;
}

export type WackyDoodleId =
  | 'paw'
  | 'bowl'
  | 'moon'
  | 'bolt'
  | 'spark'
  | 'brush'
  | 'coffee';

export interface WackyStatusDetails {
  text: string;
  doodle: WackyDoodleId;
}

export interface HyderabadClockSnapshot extends HyderabadClockAngles {
  timeString: string;
  dateString: string;
  timezoneLabel: string;
  partOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  wackyStatus: string;
  wackyDoodle: WackyDoodleId;
}

/**
 * Short, quirky, to-the-point IST status hints paired with a hand-drawn doodle icon
 * for the handwritten Gochi Hand hover tooltip on LocalTimeClock.
 */
export function getHyderabadWackyDetails(hour24: number): WackyStatusDetails {
  const h = ((Math.floor(hour24) % 24) + 24) % 24;
  if (h >= 5 && h < 7) return { text: 'Might be dozing', doodle: 'moon' };
  if (h >= 7 && h < 9) return { text: 'Might be walking Kaju', doodle: 'paw' };
  if (h >= 9 && h < 12) return { text: 'Might be nudging pixels', doodle: 'spark' };
  if (h >= 12 && h < 14) return { text: 'Might be chomping', doodle: 'bowl' };
  if (h >= 14 && h < 17) return { text: 'Thinking of saving the future', doodle: 'bolt' };
  if (h >= 17 && h < 19) return { text: 'Might be walking Kaju', doodle: 'paw' };
  if (h >= 19 && h < 21) return { text: 'Might be painting poorly', doodle: 'brush' };
  if (h >= 21 && h < 23) return { text: 'Might be brewing weird ideas', doodle: 'coffee' };
  return { text: 'Might be dozing (finally)', doodle: 'moon' };
}

export function getHyderabadWackyStatus(hour24: number): string {
  return getHyderabadWackyDetails(hour24).text;
}

export function formatHyderabadTime(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: HYDERABAD_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(date)
    .toUpperCase();
}

export function formatHyderabadDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: HYDERABAD_TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function getHyderabadHour24(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: HYDERABAD_TIME_ZONE,
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '12';
  const parsed = Number.parseInt(hourPart, 10);
  return Number.isFinite(parsed) ? parsed % 24 : 12;
}

export function getHyderabadClockAngles(
  date: Date = new Date(),
): HyderabadClockAngles {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: HYDERABAD_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const readPart = (type: Intl.DateTimeFormatPartTypes, fallback: number) => {
    const raw = parts.find((p) => p.type === type)?.value;
    const parsed = raw ? Number.parseInt(raw, 10) : fallback;
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const hour24 = readPart('hour', 12) % 24;
  const minute = readPart('minute', 0) % 60;
  const second = readPart('second', 0) % 60;

  const secondDeg = second * 6;
  const minuteDeg = Number(((minute + second / 60) * 6).toFixed(2));
  const hourDeg = Number((((hour24 % 12) + minute / 60 + second / 3600) * 30).toFixed(2));

  return {
    hour24,
    minute,
    second,
    hourDeg,
    minuteDeg,
    secondDeg,
  };
}

export function getHyderabadClockSnapshot(
  date: Date = new Date(),
): HyderabadClockSnapshot {
  const angles = getHyderabadClockAngles(date);
  const hour = angles.hour24;
  const partOfDay: HyderabadClockSnapshot['partOfDay'] =
    hour >= 5 && hour < 12
      ? 'Morning'
      : hour >= 12 && hour < 17
        ? 'Afternoon'
        : hour >= 17 && hour < 21
          ? 'Evening'
          : 'Night';

  const wacky = getHyderabadWackyDetails(hour);

  return {
    ...angles,
    timeString: formatHyderabadTime(date),
    dateString: formatHyderabadDate(date),
    timezoneLabel: 'IST · UTC+5:30',
    partOfDay,
    wackyStatus: wacky.text,
    wackyDoodle: wacky.doodle,
  };
}
