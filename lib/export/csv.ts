/**
 * CSV writing for the data export (RFC 4180, CRLF line endings).
 *
 * Cells that a spreadsheet would run as a formula (starting with = + - @, or
 * a tab / carriage return that some apps strip first) get a leading
 * apostrophe, so an imported task title can never execute in Excel or Sheets.
 */
const FORMULA_START = /^[=+\-@\t\r]/

export type CsvValue = string | number | boolean | null | undefined

export function csvCell(value: CsvValue): string {
  if (value === null || value === undefined) return ''
  let text = String(value)
  if (FORMULA_START.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) || text !== text.trim() ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(header: readonly string[], rows: readonly (readonly CsvValue[])[]): string {
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

export interface ExportTask {
  id: string
  title: string
  status: string
  project_id: string | null
  contexts: string[] | null
  scheduled_at: string | null
  due_date: string | null
  delegated_to: string | null
  recurrence_rule: string | null
  source?: string | null
  source_url?: string | null
  created_at: string
  completed_at: string | null
}

export const TASK_CSV_HEADER = [
  'id', 'title', 'status', 'project', 'contexts', 'scheduled_at', 'due_date',
  'delegated_to', 'recurrence_rule', 'source', 'source_url', 'created_at', 'completed_at',
] as const

export function tasksToCsv(tasks: readonly ExportTask[], projectTitles: ReadonlyMap<string, string>): string {
  return toCsv(TASK_CSV_HEADER, tasks.map((t) => [
    t.id,
    t.title,
    t.status,
    t.project_id ? projectTitles.get(t.project_id) ?? '' : '',
    (t.contexts ?? []).join('; '),
    t.scheduled_at,
    t.due_date,
    t.delegated_to,
    t.recurrence_rule,
    t.source ?? null,
    t.source_url ?? null,
    t.created_at,
    t.completed_at,
  ]))
}
