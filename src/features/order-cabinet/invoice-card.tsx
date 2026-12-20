import {
  CheckCircleIcon,
  ClockIcon,
  DownloadSimpleIcon,
  FilePdfIcon,
  InfoIcon,
  TruckIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { formatRubles, pluralizePositions, type OrderSnapshot } from '../../domain/order'
import { CopyButton } from '../../shared/ui/copy-button'

type InvoiceCardProps = {
  snapshot: OrderSnapshot
  onShowPending: () => void
}

export function InvoiceCard({ snapshot, onShowPending }: InvoiceCardProps) {
  const {
    invoice,
    matchedCount,
    pendingCount,
    pendingNames,
    totalCount,
    totalKopecks,
    stageMeta,
    stage,
  } = snapshot
  const [downloadCount, setDownloadCount] = useState(0)

  const totalCaption =
    stageMeta.paymentState === 'paid'
      ? `Оплачено по ${totalCount} позициям`
      : pendingCount > 0 && matchedCount > 0
        ? `Предварительный итог · ${matchedCount} из ${totalCount} позиций`
        : matchedCount === 0
          ? 'Сумма заявки'
          : `Итого по ${totalCount} позициям`

  const pendingPreview =
    pendingNames.length === 1
      ? `«${pendingNames[0]}»`
      : pluralizePositions(pendingNames.length)

  return (
    <section
      aria-label="Итоговая сумма и счёт на оплату"
      className="surface-card animate-enter flex flex-col justify-between p-5"
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="font-medium text-ink-secondary">{totalCaption}</span>
          {invoice && <span className="tabular font-mono text-[11px] text-ink-muted">PDF</span>}
        </div>

        <div className="mt-2">
          {matchedCount > 0 ? (
            <div className="tabular text-[32px] font-semibold leading-none tracking-tight text-ink">
              {formatRubles(totalKopecks)}
            </div>
          ) : (
            <div className="text-xl font-semibold tracking-tight text-ink-muted">
              Идёт расчёт позиций
            </div>
          )}
        </div>

        {pendingCount > 0 && matchedCount > 0 && (
          <div className="mt-3.5 rounded-xl border border-pending-border bg-pending-bg p-3 text-xs leading-relaxed text-pending-ink">
            <div className="flex items-start gap-2">
              <InfoIcon size={15} weight="fill" className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Итог ещё может измениться</p>
                <p className="mt-0.5 opacity-90">
                  Позиция {pendingPreview} ожидает подбора и не входит в текущую сумму — она не
                  бесплатна.
                </p>
                <button
                  type="button"
                  onClick={onShowPending}
                  className="pressable mt-1.5 font-semibold underline decoration-current/50 underline-offset-3 hover:decoration-current"
                >
                  Показать в списке ({pendingCount})
                </button>
              </div>
            </div>
          </div>
        )}

        {stage === 'ready' && (
          <div className="mt-3.5 rounded-xl border border-accent-border bg-accent-soft p-3 text-xs leading-relaxed text-accent">
            <div className="flex items-start gap-2">
              <CheckCircleIcon size={15} weight="fill" className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Сумма зафиксирована по всем {totalCount} позициям</p>
                <p className="mt-0.5 text-ink-secondary">
                  Счёт сформирован на полный состав. Отгрузка — 2–7 раб. дней после оплаты.
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === 'paid' && (
          <div className="mt-3.5 rounded-xl border border-line bg-subtle/75 p-3 text-xs leading-relaxed text-ink-secondary">
            <div className="flex items-start gap-2">
              <TruckIcon size={15} weight="bold" className="mt-0.5 shrink-0 text-accent" />
              <div>
                <p className="font-medium text-ink">Оплата подтверждена</p>
                <p className="mt-0.5">
                  Позиции переданы в комплектацию. Копия счёта остаётся доступной для бухгалтерии.
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === 'received' && (
          <div className="mt-3.5 rounded-xl border border-line bg-subtle/60 p-3 text-xs leading-relaxed text-ink-secondary">
            <p className="font-medium text-ink">Запросили цены у поставщиков</p>
            <p className="mt-0.5">
              Все {totalCount} позиций в работе. Сумма и счёт появятся сразу после первых ответов.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 border-t border-line pt-4">
        {invoice ? (
          <>
            <div className="mb-3 flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <FilePdfIcon size={16} className="shrink-0 text-ink-muted" />
                <span className="tabular truncate font-medium text-ink">
                  Счёт № {invoice.number}
                </span>
                <CopyButton value={invoice.number} label="номер счёта" />
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 text-xs font-medium ${
                  stageMeta.paymentState === 'paid' ? 'text-accent' : 'text-ink-muted'
                }`}
              >
                {stageMeta.paymentState === 'paid' ? (
                  <>
                    <CheckCircleIcon size={14} weight="fill" />
                    Оплачен
                  </>
                ) : (
                  <>
                    <ClockIcon size={14} />
                    Не оплачен
                  </>
                )}
              </span>
            </div>

            <a
              href={`${import.meta.env.BASE_URL}materials/${invoice.filename}`}
              download={invoice.filename}
              onClick={() => setDownloadCount((count) => count + 1)}
              className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cta px-4 text-sm font-medium text-cta-ink hover:bg-cta-hover"
            >
              <span>
                {invoice.isPartial
                  ? 'Скачать счёт на 9 позиций (PDF)'
                  : 'Скачать итоговый счёт (PDF)'}
              </span>
              <span
                key={downloadCount}
                className={downloadCount > 0 ? 'animate-download-arrow' : undefined}
              >
                <DownloadSimpleIcon size={17} weight="bold" />
              </span>
            </a>

            <p className="mt-2.5 text-[11px] leading-snug text-ink-muted">{invoice.note}</p>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-line-strong bg-subtle/50 p-3.5 text-center">
            <p className="text-xs font-medium text-ink-secondary">Счёт ещё не сформирован</p>
            <p className="mt-1 text-[11px] text-ink-muted">
              Кнопка скачивания PDF станет активной, когда менеджер подберёт позиции.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
