import { ArrowRightIcon, ClockIcon, TruckIcon } from '@phosphor-icons/react'
import {
  formatEtaParts,
  formatRubles,
  pluralizePositions,
  type OrderLine,
  type OrderSnapshot,
} from '../../domain/order'
import { Badge } from '../../shared/ui/badge'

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
          <tr className="border-b border-line bg-subtle/70 text-xs font-medium text-ink-muted">
            <th scope="col" className="w-12 py-3 pr-2 pl-5 font-medium">
              №
            </th>
            <th scope="col" className="w-[29%] py-3 pr-5 font-medium">
              В вашей заявке
            </th>
            <th scope="col" className="w-[31%] py-3 pr-5 font-medium">
              Предложение поставщика
            </th>
            <th scope="col" className="w-[9%] py-3 pr-4 text-right font-medium">
              Кол-во
            </th>
            <th scope="col" className="w-[10%] py-3 pr-4 text-right font-medium">
              Цена
            </th>
            <th scope="col" className="w-[11%] py-3 pr-4 text-right font-medium">
              Сумма
            </th>
            <th scope="col" className="w-[10%] py-3 pr-5 text-right font-medium">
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
                className={`transition-colors ${
                  isPending
                    ? 'bg-pending-row shadow-[inset_3px_0_0_var(--pending-ink)]'
                    : 'hover:bg-hover'
                }`}
              >
                <td className="tabular py-4 pr-2 pl-5 align-top font-mono text-xs text-ink-muted">
                  {String(line.id).padStart(2, '0')}
                </td>

                <td className="py-4 pr-5 align-top">
                  <div className="font-medium leading-snug text-ink">{line.clientName}</div>
                </td>

                <td className="py-4 pr-5 align-top">
                  {line.offer ? (
                    <div className="space-y-1">
                      <div className="flex items-start gap-2 text-ink-secondary">
                        <ArrowRightIcon
                          size={14}
                          aria-hidden="true"
                          className="mt-1 shrink-0 text-ink-muted"
                        />
                        <span className="leading-snug">{line.offer.name}</span>
                      </div>
                      {line.offer.sku && (
                        <div className="pl-5.5">
                          <span className="tabular inline-block rounded border border-line bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                            {line.offer.sku}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Badge tone="pending">
                        <ClockIcon size={12} weight="bold" />
                        Ожидает подбора
                      </Badge>
                      <p className="text-xs text-ink-muted">
                        Уточняем наличие и цену у поставщика
                      </p>
                    </div>
                  )}
                </td>

                <td className="tabular py-4 pr-4 text-right align-top whitespace-nowrap text-ink">
                  {line.quantity} {line.unit}
                </td>

                <td className="tabular py-4 pr-4 text-right align-top whitespace-nowrap">
                  {line.offer ? (
                    <span className="text-ink-secondary">
                      {formatRubles(line.offer.unitPriceKopecks)}
                    </span>
                  ) : (
                    <span className="text-xs text-pending-ink" aria-label="Цена уточняется">
                      Уточняется
                    </span>
                  )}
                </td>

                <td className="tabular py-4 pr-4 text-right align-top whitespace-nowrap">
                  {line.lineTotalKopecks !== null ? (
                    <span className="font-semibold text-ink">
                      {formatRubles(line.lineTotalKopecks)}
                    </span>
                  ) : (
                    <span className="text-ink-muted" aria-label="Сумма будет после подбора">
                      —
                    </span>
                  )}
                </td>

                <td className="py-4 pr-5 text-right align-top">
                  {eta ? (
                    <div className="inline-flex flex-col items-end text-xs leading-snug">
                      <span className="inline-flex items-center gap-1 font-medium text-ink-secondary whitespace-nowrap">
                        <TruckIcon size={13} className="text-ink-muted" />
                        {eta.primary}
                      </span>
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
          <tr className="border-t border-line bg-subtle/50">
            <td colSpan={4} className="py-3.5 pr-4 pl-5 text-xs text-ink-muted">
              {isFiltered ? (
                <span>
                  Показано {lines.length} из {snapshot.totalCount} · сумма относится ко всей заявке
                </span>
              ) : snapshot.pendingCount > 0 && snapshot.matchedCount > 0 ? (
                <span>
                  Оценено {snapshot.matchedCount} из {snapshot.totalCount} позиций ·{' '}
                  {pluralizePositions(snapshot.pendingCount)} ожидает подбора
                </span>
              ) : snapshot.matchedCount === 0 ? (
                <span>Все {snapshot.totalCount} позиций переданы в подбор</span>
              ) : (
                <span>Подобраны все {snapshot.totalCount} позиций заявки</span>
              )}
            </td>
            <td colSpan={2} className="py-3.5 pr-4 text-right">
              <div className="text-[11px] text-ink-muted">
                {snapshot.pendingCount > 0 && snapshot.matchedCount > 0
                  ? 'Предварительный итог'
                  : 'Итого по заявке'}
              </div>
              <div className="tabular text-base font-semibold text-ink">
                {snapshot.matchedCount > 0 ? formatRubles(snapshot.totalKopecks) : '—'}
              </div>
            </td>
            <td className="py-3.5 pr-5" />
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
