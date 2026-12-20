import {
  formatEtaParts,
  formatRubles,
  type OrderLine,
  type OrderSnapshot,
} from '../../domain/order'

type ItemsTableProps = {
  lines: readonly OrderLine[]
  snapshot: OrderSnapshot
  isFiltered: boolean
}

export function ItemsTable({ lines, snapshot, isFiltered }: ItemsTableProps) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-y border-line bg-subtle/80 text-xs font-medium text-ink-muted">
            <th scope="col" className="w-10 py-2.5 pr-2 pl-3 font-medium">
              №
            </th>
            <th scope="col" className="w-[30%] py-2.5 pr-6 font-medium">
              В заявке
            </th>
            <th scope="col" className="w-[32%] py-2.5 pr-6 font-medium">
              Предложение поставщика
            </th>
            <th scope="col" className="w-[8%] py-2.5 pr-4 text-right font-medium">
              Кол-во
            </th>
            <th scope="col" className="w-[10%] py-2.5 pr-4 text-right font-medium">
              Цена
            </th>
            <th scope="col" className="w-[11%] py-2.5 pr-4 text-right font-medium">
              Сумма
            </th>
            <th scope="col" className="w-[10%] py-2.5 pr-3 text-right font-medium">
              Отгрузка
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {lines.map((line) => {
            const isPending = line.status === 'pending'
            const eta = line.offer?.shippingEta ? formatEtaParts(line.offer.shippingEta) : null

            return (
              <tr
                key={line.id}
                className={`transition-colors ${isPending ? 'bg-hover' : 'hover:bg-hover'}`}
              >
                <td className="tabular py-3.5 pr-2 pl-3 align-top font-mono text-xs text-ink-muted">
                  {String(line.id).padStart(2, '0')}
                </td>

                <td className="py-3.5 pr-6 align-top font-medium leading-snug text-ink">
                  {line.clientName}
                </td>

                <td className="py-3.5 pr-6 align-top leading-snug">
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
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-pending-dot" />
                      Ожидает подбора
                    </span>
                  )}
                </td>

                <td className="tabular py-3.5 pr-4 text-right align-top whitespace-nowrap text-ink">
                  {line.quantity} {line.unit}
                </td>

                <td className="tabular py-3.5 pr-4 text-right align-top whitespace-nowrap text-ink-secondary">
                  {line.offer ? (
                    formatRubles(line.offer.unitPriceKopecks)
                  ) : (
                    <span className="text-ink-muted" aria-label="Цена уточняется">
                      —
                    </span>
                  )}
                </td>

                <td className="tabular py-3.5 pr-4 text-right align-top whitespace-nowrap">
                  {line.lineTotalKopecks !== null ? (
                    <span className="font-semibold text-ink">
                      {formatRubles(line.lineTotalKopecks)}
                    </span>
                  ) : (
                    <span className="text-ink-muted" aria-label="Сумма после подбора">
                      —
                    </span>
                  )}
                </td>

                <td className="py-3.5 pr-3 text-right align-top">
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
                </td>
              </tr>
            )
          })}
        </tbody>

        <tfoot>
          <tr className="border-t border-line">
            <td colSpan={4} className="py-4 pr-4 pl-3 text-xs text-ink-muted">
              {isFiltered
                ? `Показано ${lines.length} из ${snapshot.totalCount} · итог указан по всей заявке`
                : snapshot.pendingCount > 0 && snapshot.matchedCount > 0
                  ? `Оценено ${snapshot.matchedCount} из ${snapshot.totalCount} позиций`
                  : `Всего позиций: ${snapshot.totalCount}`}
            </td>
            <td colSpan={2} className="py-4 pr-4 text-right">
              <span className="mr-3 text-xs text-ink-muted">
                {snapshot.pendingCount > 0 && snapshot.matchedCount > 0
                  ? 'Предварительно'
                  : 'Итого'}
              </span>
              <span className="tabular text-base font-semibold text-ink">
                {snapshot.matchedCount > 0 ? formatRubles(snapshot.totalKopecks) : '—'}
              </span>
            </td>
            <td className="py-4 pr-3" />
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
