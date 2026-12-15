/** Platform navigation. `ready: false` marks screens that arrive in a later phase. */
export type NavItem = { href: string; label: string; ready?: boolean }
export type NavGroup = { label: string; icon: string; href?: string; items?: NavItem[] }

export const NAV: NavGroup[] = [
  { label: 'Inicio', icon: 'home', href: '/' },
  {
    label: 'CRM',
    icon: 'users',
    items: [
      { href: '/crm/contactos', label: 'Contactos', ready: false },
      { href: '/crm/empresas', label: 'Empresas', ready: false },
      { href: '/crm/negocios', label: 'Negocios', ready: false },
      { href: '/crm/tareas', label: 'Tareas', ready: false },
    ],
  },
  {
    label: 'Contenido',
    icon: 'globe',
    items: [
      { href: '/contenido/sitios', label: 'Sitios web' },
      { href: '/contenido/paginas', label: 'Páginas' },
      { href: '/contenido/blog', label: 'Blog' },
      { href: '/contenido/medios', label: 'Imágenes y archivos' },
    ],
  },
  {
    label: 'Marketing',
    icon: 'megaphone',
    items: [
      { href: '/marketing/formularios', label: 'Formularios' },
      { href: '/marketing/envios', label: 'Envíos recibidos' },
    ],
  },
  { label: 'Reportes', icon: 'chart', href: '/reportes' },
  {
    label: 'Configuración',
    icon: 'settings',
    items: [
      { href: '/configuracion/usuarios', label: 'Usuarios' },
      { href: '/configuracion/pipelines', label: 'Pipelines', ready: false },
      { href: '/configuracion/dominios', label: 'Dominios' },
    ],
  },
]

/** True when `href` is the current screen or one of its children. */
export const isActive = (pathname: string, href: string): boolean =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
