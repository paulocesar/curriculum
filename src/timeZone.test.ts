import { describe, expect, it } from 'vitest';
import {
  browserTimeZone,
  cityName,
  dayKey,
  formatTime,
  loadTimeZone,
  saveTimeZone,
  TIME_ZONE_KEY,
  timeZoneLabel,
  timeZones,
} from './timeZone.ts';

describe('the chosen time zone', () => {
  it('is the browser time zone until one is chosen', () => {
    expect(loadTimeZone(localStorage)).toEqual({ timeZone: browserTimeZone(), chosen: false });
    saveTimeZone('Asia/Tokyo', localStorage);
    expect(loadTimeZone(localStorage)).toEqual({ timeZone: 'Asia/Tokyo', chosen: true });
  });

  it("is forgotten when the browser's own time zone is chosen again", () => {
    saveTimeZone('Asia/Tokyo', localStorage);
    saveTimeZone(browserTimeZone(), localStorage);
    expect(localStorage.getItem(TIME_ZONE_KEY)).toBeNull();
    expect(loadTimeZone(localStorage).chosen).toBe(false);
  });

  it('is ignored when the saved one does not exist', () => {
    localStorage.setItem(TIME_ZONE_KEY, 'Mars/Olympus');
    expect(loadTimeZone(localStorage)).toEqual({ timeZone: browserTimeZone(), chosen: false });
  });
});

describe('time zone names', () => {
  it('labels a time zone with its offset at a given moment', () => {
    const now = new Date('2026-12-27T15:00:00Z');
    expect(timeZoneLabel('America/Sao_Paulo', now)).toBe('America/Sao_Paulo (GMT-3)');
    expect(timeZoneLabel('Asia/Tokyo', now)).toBe('Asia/Tokyo (GMT+9)');
    expect(timeZoneLabel('UTC', now)).toBe('UTC (GMT+0)');
  });

  it('names the city of a time zone, with its accents', () => {
    expect(cityName('America/Sao_Paulo')).toBe('São Paulo');
    expect(cityName('America/Bogota')).toBe('Bogotá');
    expect(cityName('America/Argentina/Buenos_Aires')).toBe('Buenos Aires');
    expect(cityName('Asia/Tokyo')).toBe('Tokyo');
    expect(cityName('UTC')).toBe('UTC');
  });

  it('lists the time zones, UTC included', () => {
    expect(timeZones()).toContain('America/Sao_Paulo');
    expect(timeZones()).toContain('UTC');
  });
});

describe('dates in a time zone', () => {
  it('gives the day and time of a moment in a time zone', () => {
    const date = '2026-12-27T18:50:00-05:00';
    expect(dayKey(date, 'America/Sao_Paulo')).toBe('2026-12-27');
    expect(formatTime(date, 'America/Sao_Paulo', 'pt-BR')).toBe('20:50');
    expect(dayKey(date, 'Asia/Tokyo')).toBe('2026-12-28');
    expect(formatTime(date, 'Asia/Tokyo', 'pt-BR')).toBe('08:50');
  });
});
