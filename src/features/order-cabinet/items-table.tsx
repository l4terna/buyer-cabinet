import type { CSSProperties } from 'react'
import { formatEtaParts, formatRubles, type OrderLine } from '../../domain/order'

type ItemsTableProps = {
  lines: readonly OrderLine[]
  cascadeKey: string
  isInitialLoad: boolean
}

export function ItemsTable({ lines, cascadeKey, isInitialLoad }: ItemsTableProps) {
  const cascadeBase = isInitialLoad ? '115ms' : '0ms'
  const cellAnimClass = isInitialLoad ? undefined : 'animate-cell-change'

  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <thead className="enter-thead">
          <tr className="bg-subtle/80 text-xs font-medium text-ink-muted">
            <th scope="col" className="w-10 border-y border-line py-2.5 pr-2 pl-3 font-medium">
              №
            </th>
            <th scope="col" className="w-[30%] border-y border-line py-2.5 pr-6 font-medium">
              В заявке
            </th>
            <th scope="col" className="w-[32%] border-y border-line py-2.5 pr-6 font-medium">
              Предложение поставщика
            </th>
            <th scope="col" className="w-[8%] border-y border-line py-2.5 pr-4 text-right font-medium">
              Кол-во
            </th>
            <th scope="col" className="w-[10%] border-y border-line py-2.5 pr-4 text-right font-medium">
              Цена
            </th>
            <th scope="col" className="w-[11%] border-y border-line py-2.5 pr-4 text-right font-medium">
              Сумма
            </th>
            <th scope="col" className="w-[10%] border-y border-line py-2.5 pr-3 text-right font-medium">
              Отгрузка
            </th>
          </tr>
        </thead>

        <tbody
          key={cascadeKey}
          style={{ '--cascade-base': cascadeBase } as CSSProperties}
        >
          {lines.map((line, index) => {
            const isPending = line.status === 'pending'
            const eta = line.offer?.shippingEta ? formatEtaParts(line.offer.shippingEta) : null
            const offerKey = `${line.status}-${line.offer?.sku ?? 'none'}`

            return (
              <tr
                key={line.id}
                style={{ '--row-index': index } as CSSProperties}
                className={`row-enter table-row ${isPending ? 'bg-hover' : 'hover:bg-hover'}`}
              >
                <td className="tabular border-b border-line py-3.5 pr-2 pl-3 align-top font-mono text-xs text-ink-muted">
                  {String(line.id).padStart(2, '0')}
                </td>

                <td className="border-b border-line py-3.5 pr-6 align-top font-medium leading-snug text-ink">
                  {line.clientName}
                </td>

                <td className="border-b border-line py-3.5 pr-6 align-top leading-snug">
                  <div key={offerKey} className={cellAnimClass}>
                    {line.offer ? (
                      <div>
                        <span className="text-ink-secondary">{line.offer.name}</span>
                        {line.offer.sku && (
                          <span className="tabular ml-2 font-mono text-[11px] text-ink-muted">
                            {line.offer.sku}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-[13px] font-medium text-pending-ink">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-pending-dot"
                        />
                        Ожидает подбора
                      </span>
                    )}
                  </div>
                </td>

                <td className="tabular border-b border-line py-3.5 pr-4 text-right align-top whitespace-nowrap text-ink">
                  {line.quantity} {line.unit}
                </td>

                <td className="tabular border-b border-line py-3.5 pr-4 text-right align-top whitespace-nowrap text-ink-secondary">
                  <div key={offerKey} className={cellAnimClass}>
                    {line.offer ? (
                      formatRubles(line.offer.unitPriceKopecks)
                    ) : (
                      <span className="text-ink-muted" aria-label="Цена уточняется">
                        —
                      </span>
                    )}
                  </div>
                </td>

                <td className="tabular border-b border-line py-3.5 pr-4 text-right align-top whitespace-nowrap">
                  <div key={offerKey} className={cellAnimClass}>
                    {line.lineTotalKopecks !== null ? (
                      <span className="font-semibold text-ink">
                        {formatRubles(line.lineTotalKopecks)}
                      </span>
                    ) : (
                      <span className="text-ink-muted" aria-label="Сумма после подбора">
                        —
                      </span>
                    )}
                  </div>
                </td>

                <td className="border-b border-line py-3.5 pr-3 text-right align-top">
                  <div key={offerKey} className={cellAnimClass}>
                    {eta ? (
                      <div className="inline-flex flex-col items-end text-xs leading-snug">
                        <span className="whitespace-nowrap text-ink-secondary">{eta.primary}</span>
                        {eta.secondary && (
                          <span className="text-[11px] text-ink-muted">{eta.secondary}</span>
                        )}
                      </div>
                    ) : line.offer ? (
                      <span className="text-xs text-ink-muted">Уточняется</span>
                    ) : (
                      <span className="text-xs text-ink-muted">—</span>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
