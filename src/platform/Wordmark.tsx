/** Text wordmark. No invented monogram: the real INQSOL logo file goes here once it is uploaded to the platform. */
export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`flex items-baseline gap-2 text-lg font-black ${dark ? 'text-ink' : 'text-white'}`}>
      INQSOL
      <span className={`border-l pl-2 text-sm font-bold ${dark ? 'border-line text-sprout-deep' : 'border-slate-line text-sprout'}`}>
        CRM
      </span>
    </span>
  )
}
