import { describe, expect, it } from 'vitest'
import { RECIPE_GROUPS, RECIPES } from '../src/data/recipes'

describe('cooking recipes', () => {
  it('fit in the pot (1–5 ingredients) and have text in both languages', () => {
    for (const r of RECIPES) {
      const total = r.ings.reduce((n, [, c]) => n + c, 0)
      expect(total, r.dish).toBeGreaterThan(0)
      expect(total, r.dish).toBeLessThanOrEqual(5)
      expect(r.result.vi && r.result.en, r.dish).toBeTruthy()
      if (r.tip) expect(r.tip.vi && r.tip.en, r.dish).toBeTruthy()
      for (const name of Object.keys(r.hint ?? {})) expect(r.ings.some(([n]) => n === name), name).toBe(true)
      expect(r.source.url).toMatch(/^https:\/\//)
    }
  })

  it('has recipes in every group', () => {
    for (const g of RECIPE_GROUPS) expect(RECIPES.some((r) => r.group === g), g).toBe(true)
  })
})
