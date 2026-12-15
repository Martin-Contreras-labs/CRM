import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { beforeAll, describe, expect, it } from 'vitest'

import { collectTracking } from '@/blocks/Form/Component'
import { submissionsToCsv } from '@/forms/csv'
import { validateSubmission } from '@/forms/validate'

const contactFields = [
  { blockType: 'text', name: 'nombre', label: 'Nombre', required: true },
  { blockType: 'email', name: 'email', label: 'Correo', required: true },
  { blockType: 'number', name: 'empleados', label: 'Empleados', required: false },
]

describe('validateSubmission', () => {
  it('accepts a complete submission', () => {
    expect(
      validateSubmission(contactFields, [
        { field: 'nombre', value: 'Ana' },
        { field: 'email', value: 'ana@empresa.cl' },
      ]),
    ).toEqual([])
  })
  it('rejects missing required fields, bad emails and non-numbers', () => {
    const errs = validateSubmission(contactFields, [
      { field: 'nombre', value: '  ' },
      { field: 'email', value: 'ana@' },
      { field: 'empleados', value: 'muchos' },
    ])
    expect(errs.map((e) => e.field)).toEqual(['nombre', 'email', 'empleados'])
  })
})

describe('collectTracking', () => {
  it('reads page, utm params and referrer', () => {
    expect(
      collectTracking(
        { pathname: '/adam', search: '?utm_source=linkedin&utm_campaign=q1&x=1' },
        '',
        'es',
      ),
    ).toEqual({
      page: '/adam',
      locale: 'es',
      referrer: undefined,
      utm: { source: 'linkedin', campaign: 'q1' },
    })
  })
})

describe('submissionsToCsv', () => {
  it('builds one column per field and escapes commas and quotes', () => {
    const csv = submissionsToCsv([
      {
        id: 1,
        createdAt: '2026-12-10',
        form: { title: 'Contacto' },
        page: '/contacto',
        utm: { source: 'google' },
        submissionData: [
          { field: 'nombre', value: 'Pérez, "Ana"' },
          { field: 'email', value: 'a@b.cl' },
        ],
      },
    ])
    const [header, row] = csv.replace('﻿', '').trim().split('\r\n')
    expect(header).toBe(
      'id,fecha,formulario,nombre,email,pagina,idioma,referrer,utm_source,utm_medium,utm_campaign,utm_term,utm_content',
    )
    expect(row).toBe('1,2026-12-10,Contacto,"Pérez, ""Ana""",a@b.cl,/contacto,,,google,,,,')
  })
})

describe('form submissions (database)', () => {
  let payload: Payload
  let formId: number

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'form-submissions', where: {}, overrideAccess: true })
    const site =
      (await payload.find({ collection: 'sites', where: { name: { equals: 'Sitio test' } }, limit: 1 })).docs[0] ??
      (await payload.create({ collection: 'sites', data: { name: 'Sitio test', status: 'preparing', domains: [{ domain: 'test.localhost' }] } }))
    const form = await payload.create({
      collection: 'forms',
      data: {
        site: site.id,
        title: 'Contacto test',
        submitButtonLabel: 'Enviar',
        confirmationType: 'message',
        confirmationMessage: {
          root: {
            type: 'root',
            version: 1,
            direction: null,
            format: '',
            indent: 0,
            children: [
              {
                type: 'paragraph',
                version: 1,
                direction: null,
                format: '',
                indent: 0,
                textFormat: 0,
                textStyle: '',
                children: [
                  {
                    type: 'text',
                    version: 1,
                    text: 'Gracias',
                    detail: 0,
                    format: 0,
                    mode: 'normal',
                    style: '',
                  },
                ],
              },
            ],
          },
        } as never,
        fields: contactFields as never,
      },
      overrideAccess: true,
    })
    formId = form.id
  })

  it('rejects a submission with an invalid email', async () => {
    await expect(
      payload.create({
        collection: 'form-submissions',
        data: {
          form: formId,
          submissionData: [
            { field: 'nombre', value: 'Ana' },
            { field: 'email', value: 'no-es-correo' },
          ],
        },
      }),
    ).rejects.toThrow()
  })

  it('stores a valid submission with its page, locale and utm_source', async () => {
    const doc = await payload.create({
      collection: 'form-submissions',
      data: {
        form: formId,
        submissionData: [
          { field: 'nombre', value: 'Ana' },
          { field: 'email', value: 'ana@empresa.cl' },
        ],
        page: '/contacto',
        locale: 'es',
        utm: { source: 'linkedin' },
      } as never,
    })
    const saved = (await payload.findByID({
      collection: 'form-submissions',
      id: doc.id,
    })) as unknown as {
      page: string
      locale: string
      utm: { source: string }
    }
    expect(saved.page).toBe('/contacto')
    expect(saved.locale).toBe('es')
    expect(saved.utm.source).toBe('linkedin')
  })

  it('drops an unknown locale instead of failing', async () => {
    const doc = await payload.create({
      collection: 'form-submissions',
      data: {
        form: formId,
        submissionData: [
          { field: 'nombre', value: 'Ana' },
          { field: 'email', value: 'ana@empresa.cl' },
        ],
        locale: 'xx',
      } as never,
    })
    expect((doc as unknown as { locale?: string }).locale ?? null).toBeNull()
  })
})
