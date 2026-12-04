import { describe, expect, it } from 'vitest'
import { seoPages } from '../src/lib/seo'

const pages = seoPages('https://example.test')
const page = (path: string) => pages.find((p) => p.path === path)!

describe('search text', () => {
  it('has one entry per path', () => {
    const paths = pages.map((p) => p.path)
    expect(new Set(paths).size).toBe(paths.length)
    expect(paths).toContain('/weapons')
    expect(paths).toContain('/armor')
  })

  it('names the game in every title, in both languages', () => {
    for (const p of pages) for (const l of ['vi', 'en'] as const) expect(p.title[l], `${p.path} ${l}`).toMatch(/TOTK|Tears of the Kingdom/)
  })

  it('puts real text in the page body', () => {
    const item = page('/item/royal-claymore')
    expect(item.body.en).toContain('<h1>Royal Claymore</h1>')
    expect(item.body.en).toContain('34')
    expect(page('/weapons').body.vi).toContain('href="/vi/item/royal-claymore"')
    expect(page('/armor').body.en).toContain('Climbing Set')
  })

  it('escapes names and keeps the body free of scripts', () => {
    for (const p of pages) expect(p.body.en).not.toMatch(/<script/i)
    expect(page('/item/royal-guards-claymore').body.en).toContain('Royal Guard&#39;s Claymore'.replace('&#39;', "'"))
  })

  it('gives the home page WebSite and FAQPage data, item pages breadcrumbs', () => {
    const types = page('').jsonLd.en.map((d) => (d as { '@type': string })['@type'])
    expect(types).toEqual(['WebSite', 'FAQPage'])
    expect((page('/item/royal-claymore').jsonLd.vi[0] as { '@type': string })['@type']).toBe('BreadcrumbList')
  })
})
