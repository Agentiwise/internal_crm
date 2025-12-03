import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDebounce } from './useDebounce'

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should return the initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 300))
    expect(result.current).toBe('initial')
  })

  it('should not update the value before the delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 300 } }
    )

    expect(result.current).toBe('initial')

    rerender({ value: 'updated', delay: 300 })

    // Value should still be initial before delay
    expect(result.current).toBe('initial')

    // Advance time but not enough
    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(result.current).toBe('initial')
  })

  it('should update the value after the delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 300 } }
    )

    rerender({ value: 'updated', delay: 300 })

    // Advance time past the delay
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(result.current).toBe('updated')
  })

  it('should use default delay of 300ms', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value),
      { initialProps: { value: 'initial' } }
    )

    rerender({ value: 'updated' })

    // Should not update before 300ms
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(result.current).toBe('initial')

    // Should update at 300ms
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe('updated')
  })

  it('should reset the timer on each value change', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 300 } }
    )

    // First update
    rerender({ value: 'first', delay: 300 })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    // Second update - should reset timer
    rerender({ value: 'second', delay: 300 })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    // Still shows initial because timer was reset
    expect(result.current).toBe('initial')

    // Complete the delay
    act(() => {
      vi.advanceTimersByTime(100)
    })

    // Should show the latest value
    expect(result.current).toBe('second')
  })

  it('should work with different types', () => {
    // Number
    const { result: numberResult, rerender: rerenderNumber } = renderHook(
      ({ value }) => useDebounce(value, 100),
      { initialProps: { value: 0 } }
    )

    rerenderNumber({ value: 42 })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(numberResult.current).toBe(42)

    // Object
    const { result: objectResult, rerender: rerenderObject } = renderHook(
      ({ value }) => useDebounce(value, 100),
      { initialProps: { value: { foo: 'bar' } } }
    )

    const newObject = { foo: 'baz' }
    rerenderObject({ value: newObject })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(objectResult.current).toEqual({ foo: 'baz' })

    // Array
    const { result: arrayResult, rerender: rerenderArray } = renderHook(
      ({ value }) => useDebounce(value, 100),
      { initialProps: { value: [1, 2, 3] } }
    )

    rerenderArray({ value: [4, 5, 6] })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(arrayResult.current).toEqual([4, 5, 6])
  })

  it('should handle delay changes', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 300 } }
    )

    // Update with longer delay
    rerender({ value: 'updated', delay: 500 })

    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe('initial')

    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(result.current).toBe('updated')
  })

  it('should cleanup timeout on unmount', () => {
    const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout')

    const { unmount, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'initial' } }
    )

    rerender({ value: 'updated' })
    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalled()
    clearTimeoutSpy.mockRestore()
  })

  it('should handle rapid successive changes', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 100 } }
    )

    // Rapid changes
    rerender({ value: 'a', delay: 100 })
    act(() => {
      vi.advanceTimersByTime(50)
    })

    rerender({ value: 'b', delay: 100 })
    act(() => {
      vi.advanceTimersByTime(50)
    })

    rerender({ value: 'c', delay: 100 })
    act(() => {
      vi.advanceTimersByTime(50)
    })

    rerender({ value: 'd', delay: 100 })

    // Still initial
    expect(result.current).toBe('initial')

    // Complete delay
    act(() => {
      vi.advanceTimersByTime(100)
    })

    // Should be the last value
    expect(result.current).toBe('d')
  })
})
