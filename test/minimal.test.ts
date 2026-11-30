import { describe, it, expect } from 'vitest'

describe('Minimal test', () => {
  it('should pass', () => {
    expect(1 + 1).toBe(2)
  })

  it('should work with async', async () => {
    await Promise.resolve()
    expect(true).toBe(true)
  })
})