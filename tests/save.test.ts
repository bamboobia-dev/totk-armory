import { describe, expect, it } from 'vitest'
import { toggleKeys } from '../src/lib/save'

describe('toggleKeys', () => {
  it('adds every key when any is missing', () => {
    expect([...toggleKeys(new Set([1]), [1, 2])].sort()).toEqual([1, 2])
  })
  it('removes every key when all are present', () => {
    expect([...toggleKeys(new Set([1, 2, 3]), [1, 2])]).toEqual([3])
  })
  it('does not change the set it was given', () => {
    const s = new Set([1])
    toggleKeys(s, [2])
    expect([...s]).toEqual([1])
  })
})
