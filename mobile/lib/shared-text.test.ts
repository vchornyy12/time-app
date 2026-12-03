import { describe, expect, it } from 'vitest'
import { sharedTitle } from './shared-text'

describe('sharedTitle', () => {
  it('keeps plain shared text', () => {
    expect(sharedTitle({ text: '  Buy milk \n and bread ' })).toBe('Buy milk and bread')
  })
  it('names a bare shared link with its page title', () => {
    expect(sharedTitle({ text: 'https://example.com/a', webUrl: 'https://example.com/a', meta: { title: 'Q4 plan' } }))
      .toBe('Q4 plan https://example.com/a')
  })
  it('keeps text that already describes the link', () => {
    expect(sharedTitle({ text: 'Read this https://example.com/a', webUrl: 'https://example.com/a', meta: { title: 'Q4 plan' } }))
      .toBe('Read this https://example.com/a')
  })
  it('fits the 500-character limit and keeps the link', () => {
    const url = 'https://example.com/doc'
    const title = sharedTitle({ text: `${'word '.repeat(200)}${url}`, webUrl: url })
    expect(Array.from(title).length).toBeLessThanOrEqual(500)
    expect(title.endsWith(url)).toBe(true)
  })
  it('shortens long text without a link', () => {
    const title = sharedTitle({ text: 'a'.repeat(600) })
    expect(Array.from(title)).toHaveLength(500)
    expect(title.endsWith('…')).toBe(true)
  })
})
