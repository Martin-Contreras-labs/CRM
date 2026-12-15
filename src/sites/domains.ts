/** Lowercase host without protocol, path or port: "https://WWW.inqsol.cl:443/x" -> "www.inqsol.cl". */
export const normalizeDomain = (input: string): string =>
  input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/:\d+$/, '')

export const DEFAULT_PLATFORM_HOSTS = ['localhost', '127.0.0.1', 'crm.inqsol.cl']

export const platformHosts = (env: string | undefined = process.env.PLATFORM_HOSTS): string[] =>
  (env ? env.split(',') : DEFAULT_PLATFORM_HOSTS).map(normalizeDomain).filter(Boolean)

/** True when the request is for the CRM platform itself rather than one of the hosted websites. */
export const isPlatformHost = (host: string, hosts: string[] = platformHosts()): boolean =>
  hosts.includes(normalizeDomain(host))
