import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

describe('config', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'users', where: {}, overrideAccess: true })
  })

  it('offers Spanish, English and Portuguese with Spanish by default', () => {
    const loc = payload.config.localization
    expect(loc && loc.localeCodes).toEqual(['es', 'en', 'pt'])
    expect(loc && loc.defaultLocale).toBe('es')
  })

  it('makes the first user an admin and later users editors', async () => {
    const first = await payload.create({
      collection: 'users',
      data: { email: 'admin@test.cl', password: 'x-123456', name: 'A' },
      overrideAccess: true,
    })
    const second = await payload.create({
      collection: 'users',
      data: { email: 'editor@test.cl', password: 'x-123456', name: 'E' },
      overrideAccess: true,
    })
    expect(first.role).toBe('admin')
    expect(second.role).toBe('editor')
  })

  it('does not let an editor create users', async () => {
    const editor = (
      await payload.find({ collection: 'users', where: { email: { equals: 'editor@test.cl' } } })
    ).docs[0]
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'x@test.cl', password: 'x-123456' },
        user: editor,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
