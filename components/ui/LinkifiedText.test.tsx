import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LinkifiedText } from './LinkifiedText'
import { splitLinks } from '@/lib/text/links'

describe('splitLinks', () => {
  it('leaves plain text alone', () => {
    expect(splitLinks('Call Anna about the budget')).toEqual([{ type: 'text', value: 'Call Anna about the budget' }])
  })

  it('finds a link in the middle of text', () => {
    expect(splitLinks('Read https://example.com/doc?id=1 before Friday')).toEqual([
      { type: 'text', value: 'Read ' },
      { type: 'link', value: 'https://example.com/doc?id=1', href: 'https://example.com/doc?id=1' },
      { type: 'text', value: ' before Friday' },
    ])
  })

  it('keeps sentence punctuation out of the link', () => {
    const parts = splitLinks('See https://example.com/a, then https://example.com/b.')
    expect(parts.filter((p) => p.type === 'link').map((p) => p.value)).toEqual([
      'https://example.com/a',
      'https://example.com/b',
    ])
    expect(parts.at(-1)).toEqual({ type: 'text', value: '.' })
  })

  it('drops an unmatched closing bracket but keeps a matched one', () => {
    expect(splitLinks('(see https://example.com/x)')[1]).toMatchObject({ value: 'https://example.com/x' })
    expect(splitLinks('https://en.wikipedia.org/wiki/Foo_(bar)')[0]).toMatchObject({
      value: 'https://en.wikipedia.org/wiki/Foo_(bar)',
    })
  })

  it('adds https to www addresses', () => {
    expect(splitLinks('www.example.com')[0]).toEqual({ type: 'link', value: 'www.example.com', href: 'https://www.example.com' })
  })

  it('does not link other schemes', () => {
    expect(splitLinks('javascript:alert(1) ftp://x.org')).toEqual([{ type: 'text', value: 'javascript:alert(1) ftp://x.org' }])
  })
})

describe('LinkifiedText', () => {
  it('renders a link that opens in a new tab', () => {
    render(<p><LinkifiedText text="Review https://example.com/pr/1" /></p>)
    const link = screen.getByRole('link', { name: 'https://example.com/pr/1' })
    expect(link).toHaveAttribute('href', 'https://example.com/pr/1')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it('does not pass link clicks to the parent', () => {
    const onParentClick = vi.fn()
    render(<div onClick={onParentClick}><LinkifiedText text="https://example.com" /></div>)
    fireEvent.click(screen.getByRole('link'))
    expect(onParentClick).not.toHaveBeenCalled()
  })
})
