// Run: node --test agent/google-chat-mcp/
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cardText, cleanText, isExcluded, mentionedUsers } from './text.mjs'

const MENTION = '<chat-user data-user="users/111"></chat-user> перевіряй, і <chat-user data-user="users/all"></chat-user>'

test('mentions become @names, @all stays @all, unknown IDs stay readable', () => {
  assert.equal(cleanText(MENTION, new Map([['users/111', 'Razak']])), '@Razak перевіряй, і @all')
  assert.equal(cleanText(MENTION), '@users/111 перевіряй, і @all')
  assert.deepEqual(mentionedUsers(MENTION + MENTION), ['users/111', 'users/all'])
})

test('custom emoji tags and Markdown escapes are removed', () => {
  assert.equal(cleanText('Вітання\\!<chat-emoji data-emoji-name=":binariks:"></chat-emoji>💙'), 'Вітання!:binariks:💙')
  assert.equal(cleanText('a\\_b \\[x\\] 2\\.5'), 'a_b [x] 2.5')
})

test('cards give bots a readable text', () => {
  const message = { cardsV2: [{ card: {
    header: { title: 'Site is DOWN', subtitle: 'binariks.com' },
    sections: [{ widgets: [{ decoratedText: { text: '<b>HTTP 503</b>' } }, { textParagraph: { text: 'since 13:05' } }] }],
  } }] }
  assert.equal(cardText(message), 'Site is DOWN\nbinariks.com\nHTTP 503\nsince 13:05')
  assert.equal(cardText({}), '')
})

test('exclusions match space ID or a part of the title', () => {
  assert.equal(isExcluded(['spaces/AAA'], 'spaces/AAA', 'X'), true)
  assert.equal(isExcluded(['AAA'], 'spaces/AAA', 'X'), true)
  assert.equal(isExcluded(['kudos'], 'spaces/B', 'Kudos Hub'), true)
  assert.equal(isExcluded(['kudos', ' '], 'spaces/B', 'Project chat'), false)
  assert.equal(isExcluded([], 'spaces/B', 'Kudos Hub'), false)
})
