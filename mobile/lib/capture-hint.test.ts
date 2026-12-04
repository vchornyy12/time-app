import { describe, expect, it } from 'vitest'
import { looksLikePrompt } from './capture-hint'

describe('looksLikePrompt', () => {
  it.each([
    'Can you plan my week around the product launch?',
    'Hey, could you remind me to call mom tomorrow',
    'Please organize my tasks by priority',
    'Help me prepare for the board meeting',
    'I want you to break this project into steps',
    'Tell me what I should focus on today',
    'What do you think I should do first?',
    'How should I prioritize my work this week when everything feels urgent?',
    'I have a big launch next month. There are many moving parts. I need a plan for marketing, sales and support. Make it detailed and split it into weeks.',
  ])('flags a request to an assistant: %s', (text) => {
    expect(looksLikePrompt(text)).toBe(true)
  })

  it.each([
    'Call Anna about the invoice',
    'Write Q3 report',
    'Find a plumber',
    'Explore pricing options for CRM',
    'What to buy for Mom?',
    'Ask Mark: can you send the contract by Friday?',
    'Review contract from Acme. Check payment terms.',
    '',
  ])('leaves an ordinary capture alone: %s', (text) => {
    expect(looksLikePrompt(text)).toBe(false)
  })
})
