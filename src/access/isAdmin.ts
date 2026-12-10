import type { Access, FieldAccess } from 'payload'

type MaybeUser = { role?: string | null } | null | undefined

export const userIsAdmin = (user: MaybeUser): boolean => Boolean(user && user.role === 'admin')

export const isAdmin: Access = ({ req: { user } }) => userIsAdmin(user as MaybeUser)

export const isAdminField: FieldAccess = ({ req: { user } }) => userIsAdmin(user as MaybeUser)

/** Admins see everyone; editors only themselves. */
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (userIsAdmin(user as MaybeUser)) return true
  return { id: { equals: user.id } }
}
