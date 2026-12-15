import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { User } from '@/payload-types'

/** The signed-in platform user (Payload session cookie), or null. */
export const getPlatformUser = cache(async (): Promise<User | null> => {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  return (user as User | null) ?? null
})

/** Sends anyone without a session to the login screen. */
export const requireUser = async (): Promise<User> => {
  const user = await getPlatformUser()
  if (!user) redirect('/login')
  return user
}

export const getPayloadClient = () => getPayload({ config: configPromise })
