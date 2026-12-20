import { ArrowBendDownRightIcon, ClockIcon, TruckIcon } from '@phosphor-icons/react'
import type { CSSProperties } from 'react'
import { formatEtaParts, formatRubles, type OrderLine } from '../../domain/order'
import { Badge } from '../../shared/ui/badge'

type ItemCardsProps = {
  lines: readonly OrderLine[]
}

export function ItemCards({ lines }: ItemCardsProps) {
  return (
    <ul className="divide-y divide-line md:hidden" aria-label="Позиции заявки">
      {lines.map((line, index) => {
        const isPending = line.status === 'pending'
        const eta = line.offer?.shippingEta ? formatEtaParts(line.offer.shippingEta) : null

        return (
          <li
            key={line.id}
            style={{ '--row-index': index } as CSSProperties}
            className={`animate-row p-4 ${
              isPending ? 'bg-pending-row shadow-[inset_3px_0_0_var(--pending-ink)]' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2">
                <span className="tabular mt-0.5 font-mono text-xs text-ink-muted">
                  {String(line.id).padStart(2, '0')}
                </span>
                <p className="text-sm font-medium leading-snug text-ink">{line.clientName}</p>
              </div>
              <span className="tabular shrink-0 rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-ink-secondary">
                {line.quantity} {line.unit}
              </span>
            </div>

            <div className="mt-2.5 pl-6">
              {line.offer ? (
                <div className="rounded-lg border border-line bg-subtle/45 p-2.5">
                  <div className="flex items-start gap-1.5 text-xs leading-snug text-ink-secondary">
                    <ArrowBendDownRightIcon
                      size={14}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-ink-muted"
                    />
                    <span>{line.offer.name}</span>
                  </div>
                  {line.offer.sku && (
                    <div className="mt-1.5 pl-5">
                      <span className="tabular rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                        {line.offer.sku}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-pending-border bg-pending-bg px-3 py-2">
                  <Badge tone="pending" className="border-0 bg-transparent p-0">
                    <ClockIcon size={13} weight="bold" />
                    Ожидает подбора
                  </Badge>
                  <p className="mt-0.5 text-xs text-pending-ink/85">
                    Цена и срок отгрузки появятся после ответа поставщика
                  </p>
                </div>
              )}

              {line.offer && line.lineTotalKopecks !== null && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="tabular text-xs text-ink-muted">
                    {line.quantity} {line.unit} × {formatRubles(line.offer.unitPriceKopecks)}
                  </div>
                  <div className="tabular text-[15px] font-semibold text-ink">
                    {formatRubles(line.lineTotalKopecks)}
                  </div>
                </div>
              )}

              {eta && (
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-muted">
                  <TruckIcon size={14} />
                  <span>
                    {eta.primary}
                    {eta.secondary ? ` ${eta.secondary}` : ''}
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
