/** Turns form submissions into a CSV (one column per form field + tracking columns). */

export type SubmissionRow = {
  id: number | string
  createdAt: string
  form?: { title?: string | null } | number | string | null
  page?: string | null
  locale?: string | null
  referrer?: string | null
  utm?: Partial<Record<(typeof UTM_KEYS)[number], string | null>> | null
  submissionData?: { field: string; value?: unknown }[] | null
}

export const UTM_KEYS = ['source', 'medium', 'campaign', 'term', 'content'] as const

const escape = (v: unknown): string => {
  const s = v === undefined || v === null ? '' : String(v)
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export const submissionsToCsv = (docs: SubmissionRow[]): string => {
  const fieldNames: string[] = []
  for (const d of docs) {
    for (const { field } of d.submissionData ?? []) if (!fieldNames.includes(field)) fieldNames.push(field)
  }
  const header = [
    'id',
    'fecha',
    'formulario',
    ...fieldNames,
    'pagina',
    'idioma',
    'referrer',
    ...UTM_KEYS.map((k) => `utm_${k}`),
  ]
  const rows = docs.map((d) => {
    const values = new Map((d.submissionData ?? []).map((s) => [s.field, s.value]))
    const formTitle = d.form && typeof d.form === 'object' ? d.form.title : d.form
    return [
      d.id,
      d.createdAt,
      formTitle,
      ...fieldNames.map((f) => values.get(f)),
      d.page,
      d.locale,
      d.referrer,
      ...UTM_KEYS.map((k) => d.utm?.[k]),
    ]
      .map(escape)
      .join(',')
  })
  // BOM so Excel opens accents correctly
  return '﻿' + [header.map(escape).join(','), ...rows].join('\r\n') + '\r\n'
}
