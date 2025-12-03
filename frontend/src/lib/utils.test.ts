import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  cn,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  getInitials,
} from './utils'

describe('utils', () => {
  describe('cn', () => {
    it('should merge class names correctly', () => {
      expect(cn('foo', 'bar')).toBe('foo bar')
    })

    it('should handle conditional classes', () => {
      expect(cn('foo', true && 'bar', false && 'baz')).toBe('foo bar')
    })

    it('should merge tailwind classes correctly', () => {
      expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
    })

    it('should handle empty inputs', () => {
      expect(cn()).toBe('')
      expect(cn('')).toBe('')
    })

    it('should handle undefined and null values', () => {
      expect(cn('foo', undefined, null, 'bar')).toBe('foo bar')
    })

    it('should handle object syntax', () => {
      expect(cn({ foo: true, bar: false, baz: true })).toBe('foo baz')
    })

    it('should handle arrays', () => {
      expect(cn(['foo', 'bar'], 'baz')).toBe('foo bar baz')
    })
  })

  describe('formatCurrency', () => {
    it('should format USD currency correctly', () => {
      expect(formatCurrency(1000)).toBe('$1,000')
    })

    it('should format large numbers with commas', () => {
      expect(formatCurrency(1234567)).toBe('$1,234,567')
    })

    it('should format zero correctly', () => {
      expect(formatCurrency(0)).toBe('$0')
    })

    it('should format negative numbers', () => {
      expect(formatCurrency(-500)).toBe('-$500')
    })

    it('should handle different currencies', () => {
      expect(formatCurrency(1000, 'EUR')).toMatch(/1,000/)
    })

    it('should round decimal values (no fraction digits)', () => {
      // The function is configured with minimumFractionDigits: 0, maximumFractionDigits: 0
      expect(formatCurrency(1000.99)).toBe('$1,001')
    })
  })

  describe('formatDate', () => {
    it('should format date string correctly', () => {
      const result = formatDate('2024-03-15T10:30:00.000Z')
      expect(result).toMatch(/Mar 15, 2024/)
    })

    it('should format Date object correctly', () => {
      const date = new Date('2024-03-15T10:30:00.000Z')
      const result = formatDate(date)
      expect(result).toMatch(/Mar 15, 2024/)
    })

    it('should handle different months', () => {
      expect(formatDate('2024-01-01')).toMatch(/Jan/)
      expect(formatDate('2024-06-15')).toMatch(/Jun/)
      expect(formatDate('2024-12-25')).toMatch(/Dec/)
    })
  })

  describe('formatDateTime', () => {
    it('should format datetime string correctly', () => {
      const result = formatDateTime('2024-03-15T10:30:00.000Z')
      // Depending on timezone, but should include date and time
      expect(result).toMatch(/Mar 15, 2024/)
      expect(result).toMatch(/\d{1,2}:\d{2}/)
    })

    it('should format Date object correctly', () => {
      const date = new Date('2024-03-15T14:45:00.000Z')
      const result = formatDateTime(date)
      expect(result).toMatch(/Mar 15, 2024/)
    })

    it('should include AM/PM', () => {
      // Test AM time
      const amResult = formatDateTime('2024-03-15T08:30:00.000Z')
      // Test PM time
      const pmResult = formatDateTime('2024-03-15T20:30:00.000Z')
      // One should be AM, one should be PM (depending on timezone)
      expect(amResult.match(/AM|PM/) || pmResult.match(/AM|PM/)).toBeTruthy()
    })
  })

  describe('formatRelativeTime', () => {
    let originalDate: typeof Date

    beforeEach(() => {
      originalDate = global.Date
      const mockNow = new Date('2024-03-15T12:00:00.000Z')
      vi.useFakeTimers()
      vi.setSystemTime(mockNow)
    })

    afterEach(() => {
      vi.useRealTimers()
      global.Date = originalDate
    })

    it('should return "just now" for times less than a minute ago', () => {
      const thirtySecondsAgo = new Date('2024-03-15T11:59:30.000Z')
      expect(formatRelativeTime(thirtySecondsAgo)).toBe('just now')
    })

    it('should return minutes ago for times less than an hour ago', () => {
      const fiveMinutesAgo = new Date('2024-03-15T11:55:00.000Z')
      expect(formatRelativeTime(fiveMinutesAgo)).toBe('5m ago')

      const thirtyMinutesAgo = new Date('2024-03-15T11:30:00.000Z')
      expect(formatRelativeTime(thirtyMinutesAgo)).toBe('30m ago')
    })

    it('should return hours ago for times less than a day ago', () => {
      const twoHoursAgo = new Date('2024-03-15T10:00:00.000Z')
      expect(formatRelativeTime(twoHoursAgo)).toBe('2h ago')

      const twelveHoursAgo = new Date('2024-03-15T00:00:00.000Z')
      expect(formatRelativeTime(twelveHoursAgo)).toBe('12h ago')
    })

    it('should return days ago for times less than a week ago', () => {
      const oneDayAgo = new Date('2024-03-14T12:00:00.000Z')
      expect(formatRelativeTime(oneDayAgo)).toBe('1d ago')

      const fiveDaysAgo = new Date('2024-03-10T12:00:00.000Z')
      expect(formatRelativeTime(fiveDaysAgo)).toBe('5d ago')
    })

    it('should return formatted date for times more than a week ago', () => {
      const twoWeeksAgo = new Date('2024-03-01T12:00:00.000Z')
      const result = formatRelativeTime(twoWeeksAgo)
      expect(result).toMatch(/Mar 1, 2024/)
    })

    it('should handle string dates', () => {
      expect(formatRelativeTime('2024-03-15T11:55:00.000Z')).toBe('5m ago')
    })
  })

  describe('getInitials', () => {
    it('should return initials from a full name', () => {
      expect(getInitials('John Doe')).toBe('JD')
    })

    it('should handle single names', () => {
      expect(getInitials('John')).toBe('J')
    })

    it('should handle three or more names (max 2 initials)', () => {
      expect(getInitials('John Michael Doe')).toBe('JM')
    })

    it('should return uppercase initials', () => {
      expect(getInitials('john doe')).toBe('JD')
    })

    it('should handle names with extra spaces', () => {
      expect(getInitials('John  Doe')).toBe('JD')
    })

    it('should handle empty names in parts', () => {
      // Due to split(' '), 'John  Doe' becomes ['John', '', 'Doe']
      // The function maps n => n[0], so '' => undefined
      // Then it joins and uppercases
      // This might cause issues - let's verify behavior
      const result = getInitials('John  Doe')
      expect(result).toBe('JD')
    })

    it('should handle hyphenated names', () => {
      expect(getInitials('Mary-Jane Watson')).toBe('MW')
    })

    it('should handle single character names', () => {
      expect(getInitials('A B')).toBe('AB')
    })
  })
})
