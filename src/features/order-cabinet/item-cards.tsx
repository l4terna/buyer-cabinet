import { formatEtaParts, formatRubles, type OrderLine } from '../../domain/order'

type ItemCardsProps = {
  lines: readonly OrderLine[]
}

export function ItemCards({ lines }: ItemCardsProps) {
  return (
    <ul className="divide-y divide-line border-t border-line md:hidden" aria-label="Позиции заявки">
      {lines.map((line) => {
        const isPending = line.status === 'pending'
        const eta = line.offer?.shippingEta ? formatEtaParts(line.offer.shippingEta) : null

        return (
          <li key={line.id} className={`py-4 ${isPending ? 'bg-hover px-2 -mx-2 rounded-lg' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="tabular font-mono text-xs text-ink-muted">
                  {String(line.id).padStart(2, '0')}
                </span>
                <p className="text-sm font-medium leading-snug text-ink">{line.clientName}</p>
              </div>
              <span className="tabular shrink-0 text-xs text-ink-muted">
                {line.quantity} {line.unit}
              </span>
            </div>

            <div className="mt-1.5 pl-6">
              {line.offer ? (
                <p className="text-[13px] leading-snug text-ink-secondary">
                  {line.offer.name}
                  {line.offer.sku && (
                    <span className="tabular ml-1.5 font-mono text-[11px] text-ink-muted">
                      {line.offer.sku}
                    </span>
                  )}
                </p>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-pending-ink">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-pending-dot" />
                  Ожидает подбора
                </span>
              )}

              {line.offer && line.lineTotalKopecks !== null && (
                <div className="mt-2.5 flex items-baseline justify-between gap-3">
                  <span className="tabular text-xs text-ink-muted">
                    {line.quantity} {line.unit} × {formatRubles(line.offer.unitPriceKopecks)}
                    {eta ? ` · ${eta.primary}` : ''}
                  </span>
                  <span className="tabular text-sm font-semibold text-ink">
                    {formatRubles(line.lineTotalKopecks)}
                  </span>
                </div>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
