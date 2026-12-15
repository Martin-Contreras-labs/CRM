import type { Payload } from 'payload'

type SiteSeed = { name: string; domains: { domain: string; primary?: boolean }[]; languages: ('es' | 'en' | 'pt')[]; description: string }

/** inqsol.localhost lets anyone preview the site on their own machine (http://inqsol.localhost:3000). */
export const INQSOL_SITE: SiteSeed = {
  name: 'INQSOL',
  domains: [{ domain: 'inqsol.cl', primary: true }, { domain: 'www.inqsol.cl' }, { domain: 'inqsol.localhost' }],
  languages: ['es', 'en', 'pt'],
  description: 'Sitio corporativo. Hoy sigue publicado en HubSpot; se traspasa al final.',
}

/** The other INQSOL product sites, registered empty so they can be built later. */
export const FUTURE_SITES: SiteSeed[] = [
  { name: 'ADAM', domains: [{ domain: 'adamchile.com', primary: true }, { domain: 'adam.localhost' }], languages: ['es'], description: 'Sitio del producto ADAM.' },
  { name: 'MADA', domains: [{ domain: 'madainqsol.com', primary: true }, { domain: 'mada.localhost' }], languages: ['es'], description: 'Sitio del producto MADA.' },
  { name: 'NOTAVAL', domains: [{ domain: 'notaval.com', primary: true }, { domain: 'notaval.localhost' }], languages: ['es'], description: 'Sitio del producto NOTAVAL.' },
]

/** Creates the site if no site has that name yet; never overwrites edits made in the platform. */
export const ensureSite = async (payload: Payload, seed: SiteSeed): Promise<number> => {
  const found = await payload.find({ collection: 'sites', where: { name: { equals: seed.name } }, limit: 1 })
  if (found.docs[0]) return found.docs[0].id
  const doc = await payload.create({ collection: 'sites', data: { ...seed, status: 'preparing' } })
  return doc.id
}
