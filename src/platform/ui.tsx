import { ExternalLink } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { Site } from '@/payload-types'
import { languageNames, primaryDomain, STATUS_LABEL } from './sites'

export function PageHeader(props: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-[1.75rem] leading-tight font-black tracking-tight">{props.title}</h1>
        {props.description && <p className="mt-1 text-muted">{props.description}</p>}
      </div>
      {props.actions && <div className="flex gap-2">{props.actions}</div>}
    </header>
  )
}

/**
 * Action link styled as a button. Engine screens (/admin, /api) open in the same tab so Back works;
 * `newTab` is only for leaving the platform (opening a public site), and says so.
 */
export function ButtonLink(props: { href: string; children: React.ReactNode; variant?: 'primary' | 'plain'; newTab?: boolean }) {
  const cls =
    props.variant === 'plain'
      ? 'border border-line bg-paper text-ink hover:border-muted'
      : 'bg-sprout-deep text-white hover:bg-sprout-deeper'
  const className = `inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 py-2 text-sm font-bold transition-colors duration-150 ${cls}`
  if (props.newTab)
    return (
      <a href={props.href} target="_blank" rel="noreferrer" className={className}>
        {props.children}
        <ExternalLink aria-hidden className="size-3.5" />
        <span className="sr-only">(se abre en otra pestaña)</span>
      </a>
    )
  if (/^\/(admin|api)(\/|$)/.test(props.href))
    return (
      <a href={props.href} className={className}>
        {props.children}
      </a>
    )
  return (
    <Link href={props.href} className={className}>
      {props.children}
    </Link>
  )
}

export function Panel(props: { title?: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-line bg-paper ${props.className ?? ''}`}>
      {props.title && (
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="font-bold">{props.title}</h2>
          {props.aside}
        </div>
      )}
      {props.children}
    </section>
  )
}

export function Table(props: { head: React.ReactNode[]; children: React.ReactNode; empty?: React.ReactNode }) {
  const hasRows = React.Children.count(props.children) > 0
  if (!hasRows && props.empty) return <>{props.empty}</>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[14px]">
        <thead>
          <tr className="border-b border-line text-[13px] text-muted">
            {props.head.map((h, i) => (
              <th key={i} className="px-5 py-2.5 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{props.children}</tbody>
      </table>
    </div>
  )
}

export const Td = (props: { children?: React.ReactNode; className?: string }) => (
  <td className={`px-5 py-3 align-top ${props.className ?? ''}`}>{props.children}</td>
)

const PILL: Record<string, string> = {
  live: 'bg-sprout-wash text-sprout-deep',
  published: 'bg-sprout-wash text-sprout-deep',
  preparing: 'bg-amber-wash text-amber',
  draft: 'bg-canvas text-muted',
  paused: 'bg-canvas text-muted',
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${PILL[status] ?? PILL.draft}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}

export function EmptyState(props: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-bold">{props.title}</p>
      <div className="mx-auto mt-1 max-w-md text-muted">{props.children}</div>
      {props.action && <div className="mt-5">{props.action}</div>}
    </div>
  )
}

/**
 * A hosted site drawn as a small browser window: its address in the bar, its content below.
 * This is the one visual signature of the platform: sites are things it runs.
 */
export function SiteWindow(props: {
  site: Site
  pages: number
  forms: number
  submissions: number
  href: string
}) {
  const { site } = props
  const domain = primaryDomain(site)
  const empty = props.pages === 0
  return (
    <Link
      href={props.href}
      className="group block overflow-hidden rounded-lg border border-line bg-paper transition-colors duration-150 hover:border-sprout-deep"
    >
      <div className="flex items-center gap-3 border-b border-line bg-canvas px-3 py-2">
        <span className="flex gap-1" aria-hidden>
          <span className="size-2 rounded-full bg-line" />
          <span className="size-2 rounded-full bg-line" />
          <span className="size-2 rounded-full bg-line" />
        </span>
        <span className="flex-1 truncate rounded bg-paper px-2.5 py-0.5 text-[13px] text-muted">
          <span>https://</span>
          <span className="font-bold text-ink">{domain}</span>
        </span>
      </div>
      <div className="px-4 pt-3.5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-lg font-black group-hover:text-sprout-deep">{site.name}</div>
            <div className="text-[13px] text-muted">{languageNames(site.languages)}</div>
          </div>
          <span className="shrink-0"><StatusPill status={site.status} label={STATUS_LABEL[site.status]} /></span>
        </div>
        {empty ? (
          <p className="mt-4 text-[13px] text-muted">Sin páginas todavía.</p>
        ) : (
          <dl className="num mt-4 grid grid-cols-3 gap-2 text-[13px] text-muted">
            <Stat label="Páginas" value={props.pages} />
            <Stat label="Formularios" value={props.forms} />
            <Stat label="Envíos" value={props.submissions} />
          </dl>
        )}
      </div>
    </Link>
  )
}

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div>
    <dd className="text-xl font-black text-ink">{value}</dd>
    <dt>{label}</dt>
  </div>
)
