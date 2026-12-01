import { describe, expect, it } from 'vitest'
import { csvCell, toCsv, tasksToCsv, type ExportTask } from './csv'

describe('csvCell', () => {
  it('leaves plain text unquoted', () => {
    expect(csvCell('Call Anna')).toBe('Call Anna')
  })

  it('writes null and undefined as empty cells', () => {
    expect(csvCell(null)).toBe('')
    expect(csvCell(undefined)).toBe('')
  })

  it('quotes commas, quotes and newlines, doubling inner quotes', () => {
    expect(csvCell('a,b')).toBe('"a,b"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('line1\nline2')).toBe('"line1\nline2"')
    expect(csvCell('line1\r\nline2')).toBe('"line1\r\nline2"')
  })

  it('quotes cells with leading or trailing spaces so they survive import', () => {
    expect(csvCell(' padded ')).toBe('" padded "')
  })

  it.each(['=SUM(A1:A2)', '+1', '-1', '@cmd', '\tx'])('guards formula start %j', (value) => {
    expect(csvCell(value).replace(/^"|"$/g, '').startsWith(`'${value[0]}`)).toBe(true)
  })

  it('guards a formula that also needs quoting', () => {
    expect(csvCell('=HYPERLINK("http://x","y")')).toBe('"\'=HYPERLINK(""http://x"",""y"")"')
  })

  it('guards a carriage return start and quotes it', () => {
    expect(csvCell('\r=1')).toBe('"\'\r=1"')
  })

  it('does not alter formula characters later in the text', () => {
    expect(csvCell('a=b')).toBe('a=b')
  })

  it('stringifies numbers and booleans', () => {
    expect(csvCell(3)).toBe('3')
    expect(csvCell(false)).toBe('false')
  })
})

describe('toCsv', () => {
  it('joins rows with CRLF and ends with a newline', () => {
    expect(toCsv(['a', 'b'], [['1', null], ['x,y', '2']])).toBe('a,b\r\n1,\r\n"x,y",2\r\n')
  })
})

describe('tasksToCsv', () => {
  const task: ExportTask = {
    id: 't1', title: '=cmd', status: 'next_actions', project_id: 'p1', contexts: ['@home', 'phone'],
    scheduled_at: null, due_date: '2026-12-05', delegated_to: null, recurrence_rule: null,
    source: 'gmail', source_url: 'https://mail.example/1', created_at: '2026-11-01T00:00:00Z', completed_at: null,
  }

  it('maps project titles, joins contexts and guards every cell', () => {
    const csv = tasksToCsv([task], new Map([['p1', 'Launch']]))
    const [header, row] = csv.trimEnd().split('\r\n')
    expect(header).toBe('id,title,status,project,contexts,scheduled_at,due_date,delegated_to,recurrence_rule,source,source_url,created_at,completed_at')
    expect(row).toBe("t1,'=cmd,next_actions,Launch,'@home; phone,,2026-12-05,,,gmail,https://mail.example/1,2026-11-01T00:00:00Z,")
  })

  it('leaves the project empty when it no longer exists', () => {
    const csv = tasksToCsv([{ ...task, title: 'ok', contexts: null }], new Map())
    expect(csv.split('\r\n')[1]).toBe('t1,ok,next_actions,,,,2026-12-05,,,gmail,https://mail.example/1,2026-11-01T00:00:00Z,')
  })
})
