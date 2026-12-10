/**
 * Rebuilds a HubSpot drag-and-drop page as a list of top-level blocks (hero / section).
 *
 * HubSpot stores a flat map of cells and modules linked by `parentCellName`, ordered by `rowIndex`
 * and `cellX`. Each top-level row of `dnd_area` is a band. When a band is a single full-width
 * column holding several rows, each of those rows becomes its own section (same background), so
 * side-by-side columns survive. Anything nested deeper is stacked inside its column.
 */
import { type Block, type HsModule, mapModule, type MapContext } from './mapModule'

type Node = HsModule & { name: string }
export type Section = {
  blockType: 'section'
  background: 'white' | 'light' | 'dark' | 'brand'
  width: 'normal'
  anchor?: string
  columns: { width: number; blocks: Block[] }[]
}
export type TopBlock = Section | Block

const ROOT = 'dnd_area'

export const backgroundOf = (hex?: string): Section['background'] => {
  if (!hex) return 'white'
  const h = hex.replace('#', '').toLowerCase()
  if (h === '2cad69') return 'brand'
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16)
  if (Number.isNaN(n)) return 'white'
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  if (lum < 0.4) return 'dark'
  if (h === 'ffffff') return 'white'
  return 'light'
}

const isCell = (n: Node) => !n.modulePath

/** Natural number at the end of an anchor ("mada07" → 7), used to order rows HubSpot exported with the same index. */
const anchorNumber = (a?: string) => (a && /\d+$/.test(a) ? Number(a.match(/\d+$/)![0]) : undefined)

/**
 * Groups siblings into visual rows. HubSpot sometimes gives several stacked rows the same
 * `rowIndex`; those are split whenever the widths would pass 12 columns.
 */
const rowsOf = (children: Node[], anchorOf: (row: Node[]) => string | undefined): Node[][] => {
  const byIndex = new Map<number, Node[]>()
  for (const c of children) {
    const r = c.rowIndex ?? 0
    byIndex.set(r, [...(byIndex.get(r) ?? []), c])
  }
  return [...byIndex.entries()]
    .sort((a, b) => a[0] - b[0])
    .flatMap(([, group]) => {
      const chunks: Node[][] = []
      let used = 12
      for (const n of group) {
        const w = n.cellWidth ?? 12
        if (used + w > 12) {
          chunks.push([])
          used = 0
        }
        chunks[chunks.length - 1].push(n)
        used += w
      }
      chunks.forEach((c) => c.sort((a, b) => (a.cellX ?? 0) - (b.cellX ?? 0)))
      if (chunks.length < 2) return chunks
      const nums = chunks.map((c) => anchorNumber(anchorOf(c)))
      return chunks
        .map((c, i) => ({ c, i, n: nums[i] }))
        .sort((a, b) => (a.n ?? Infinity) - (b.n ?? Infinity) || a.i - b.i)
        .map((x) => x.c)
    })
}

export const buildLayout = (modules: Record<string, HsModule>, ctx: MapContext): TopBlock[] => {
  const nodes: Node[] = Object.entries(modules)
    .filter(([, m]) => m.sectionId === ROOT && m.parentCellName)
    .map(([name, m]) => ({ ...m, name }))
  const childrenOf = new Map<string, Node[]>()
  for (const n of nodes) childrenOf.set(n.parentCellName!, [...(childrenOf.get(n.parentCellName!) ?? []), n])

  const silent: MapContext = { ...ctx, warn: () => {} }
  const anchorsIn = (n: Node): string[] =>
    n.modulePath
      ? mapModule(n, silent).flatMap((b) => (b.blockType === '__anchor' ? [String(b.anchor)] : []))
      : (childrenOf.get(n.name) ?? []).flatMap(anchorsIn)
  const anchorOf = (row: Node[]) => row.flatMap(anchorsIn)[0]
  const rows = (n: Node | string) => rowsOf(childrenOf.get(typeof n === 'string' ? n : n.name) ?? [], anchorOf)

  const flatten = (n: Node): Block[] =>
    isCell(n) ? rows(n).flatMap((row) => row.flatMap(flatten)) : mapModule(n, ctx)

  const bgOfTree = (n: Node): string | undefined =>
    n.sectionBackgroundColor ?? (childrenOf.get(n.name) ?? []).map(bgOfTree).find(Boolean)

  const out: TopBlock[] = []

  const emitRow = (row: Node[], bg: Section['background']) => {
    // a lone full-width wrapper around several rows: open it up so its rows keep their columns
    const innerRows = row.length === 1 && isCell(row[0]) && (row[0].cellWidth ?? 12) === 12 ? rows(row[0]) : []
    if (innerRows.length > 1 || (innerRows[0]?.length ?? 0) > 1) {
      for (const inner of innerRows) emitRow(inner, bg)
      return
    }
    const columns = row.map((n) => ({
      // a lone narrow column was centred with offsets in HubSpot; full width reads better here
      width: row.length === 1 ? 12 : Math.min(12, Math.max(1, n.cellWidth ?? 12)),
      blocks: flatten(n),
    }))
    const all = columns.flatMap((c) => c.blocks)
    if (!all.length) return

    // a band that is just a banner becomes a hero at the top level
    if (columns.length === 1 && columns[0].blocks.length === 1 && columns[0].blocks[0].blockType === 'hero') {
      out.push(columns[0].blocks[0])
      return
    }

    // anchors: first one names the section, others stay in place as tiny HTML anchors
    let anchor: string | undefined
    for (const col of columns) {
      col.blocks = col.blocks.flatMap((b) => {
        if (b.blockType !== '__anchor') return [b]
        if (!anchor) {
          anchor = String(b.anchor)
          return []
        }
        return [{ blockType: 'html', code: `<a id="${b.anchor}"></a>` }]
      })
    }
    if (!columns.some((c) => c.blocks.length)) return
    out.push({ blockType: 'section', background: bg, width: 'normal', anchor, columns })
  }

  for (const band of rows(ROOT)) emitRow(band, backgroundOf(band.map(bgOfTree).find(Boolean)))
  return out
}
