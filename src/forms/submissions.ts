import type { CollectionBeforeValidateHook, Endpoint, Field } from 'payload'
import { ValidationError } from 'payload'

import { LOCALES } from '@/utilities/locale'

import { submissionsToCsv, UTM_KEYS, type SubmissionRow } from './csv'
import { validateSubmission } from './validate'

/** Extra data stored with every submission: where it came from. */
export const trackingFields: Field[] = [
  {
    type: 'collapsible',
    label: 'Origen del envío',
    admin: { initCollapsed: false },
    fields: [
      { name: 'page', label: 'Página', type: 'text', admin: { readOnly: true } },
      {
        name: 'locale',
        label: 'Idioma',
        type: 'select',
        options: LOCALES.map((l) => ({ label: l.toUpperCase(), value: l })),
        admin: { readOnly: true },
      },
      { name: 'referrer', label: 'Vino desde (referrer)', type: 'text', admin: { readOnly: true } },
      {
        name: 'utm',
        label: 'UTM',
        type: 'group',
        admin: { readOnly: true },
        fields: UTM_KEYS.map((k) => ({ name: k, label: `utm_${k}`, type: 'text' as const })),
      },
    ],
  },
]

const clip = (v: unknown, max = 500) => (typeof v === 'string' ? v.slice(0, max) : undefined)

export const validateSubmissionHook: CollectionBeforeValidateHook = async ({ data, req, operation }) => {
  if (operation !== 'create' || !data) return data

  // never trust tracking data blindly: keep strings, clip length, whitelist locale
  data.page = clip(data.page, 300)
  data.referrer = clip(data.referrer)
  data.locale = LOCALES.includes(data.locale) ? data.locale : undefined
  if (data.utm && typeof data.utm === 'object') {
    data.utm = Object.fromEntries(UTM_KEYS.map((k) => [k, clip(data.utm[k], 200)]))
  }

  const formId = typeof data.form === 'object' && data.form ? data.form.id : data.form
  if (!formId) return data
  const form = await req.payload
    .findByID({ collection: 'forms', id: formId, depth: 0, req })
    .catch(() => null)
  if (!form) return data // the plugin's own validation reports the missing form

  const errors = validateSubmission(
    form.fields as Parameters<typeof validateSubmission>[0],
    data.submissionData,
  )
  if (errors.length) {
    throw new ValidationError({
      collection: 'form-submissions',
      errors: errors.map((e) => ({ path: e.field, message: e.message })),
    })
  }
  return data
}

/** GET /api/form-submissions/export.csv?form=<id> — logged-in users only. */
export const exportCsvEndpoint: Endpoint = {
  path: '/export.csv',
  method: 'get',
  handler: async (req) => {
    if (!req.user) return Response.json({ error: 'No autorizado' }, { status: 401 })
    const formId = req.searchParams.get('form')
    const { docs } = await req.payload.find({
      collection: 'form-submissions',
      where: formId ? { form: { equals: formId } } : undefined,
      sort: '-createdAt',
      depth: 1,
      pagination: false,
      req,
    })
    const date = new Date().toISOString().slice(0, 10)
    return new Response(submissionsToCsv(docs as unknown as SubmissionRow[]), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="envios-${formId ?? 'todos'}-${date}.csv"`,
      },
    })
  },
}
