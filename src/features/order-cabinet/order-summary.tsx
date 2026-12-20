import { CheckIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import {
  formatRubles,
  getStepVisualState,
  PROCESSING_STAGES,
  STAGE_METADATA,
  type OrderSnapshot,
  type ProcessingStage,
} from '../../domain/order'
import { CopyButton } from '../../shared/ui/copy-button'

type OrderSummaryProps = {
  snapshot: OrderSnapshot
  onStageSelect: (stage: ProcessingStage) => void
  onShowPending: () => void
}

export function OrderSummary({ snapshot, onStageSelect, onShowPending }: OrderSummaryProps) {
  const { stage, stageMeta, payer, invoice, matchedCount, pendingCount, totalCount, totalKopecks } =
    snapshot
  const [downloadCount, setDownloadCount] = useState(0)

  return (
    <section aria-label="Сводка по заявке" className="animate-enter">
      {/* Row 1: Order identity + Payer on left, Total + PDF action on right */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="tabular text-[28px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[32px]">
              Заявка № {snapshot.number}
            </h1>
            <CopyButton value={snapshot.number} label="номер заявки" />
          </div>

          <dl className="mt-2.5 flex flex-col gap-1 text-[13px] text-ink-secondary">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <div className="font-medium text-ink">
                <dt className="sr-only">Плательщик</dt>
                <dd>{payer.name}</dd>
              </div>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <div className="inline-flex items-center gap-1">
                <dt className="text-ink-muted">ИНН</dt>
                <dd className="tabular font-mono text-xs text-ink">{payer.inn}</dd>
                <CopyButton value={payer.inn} label="ИНН" />
              </div>
              <div className="inline-flex items-center gap-1">
                <dt className="text-ink-muted">КПП</dt>
                <dd className="tabular font-mono text-xs text-ink">{payer.kpp}</dd>
                <CopyButton value={payer.kpp} label="КПП" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-ink-muted">
              <div>
                <dt className="sr-only">Адрес</dt>
                <dd>{payer.address}</dd>
              </div>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <div className="inline-flex items-center gap-1">
                <dt className="sr-only">Email</dt>
                <dd>
                  <a href={`mailto:${payer.email}`} className="hover:text-ink">
                    {payer.email}
                  </a>
                </dd>
                <CopyButton value={payer.email} label="email" />
              </div>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-start lg:justify-end">
          <div className="lg:text-right">
            {matchedCount > 0 ? (
              <div className="tabular text-[28px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[32px]">
                {formatRubles(totalKopecks)}
              </div>
            ) : (
              <div className="text-xl font-medium text-ink-muted">Идёт расчёт</div>
            )}

            <div className="mt-1 text-xs text-ink-muted">
              {pendingCount > 0 && matchedCount > 0 ? (
                <span>
                  {matchedCount} из {totalCount} позиций ·{' '}
                  <button
                    type="button"
                    onClick={onShowPending}
                    className="text-pending-ink underline decoration-current/40 underline-offset-2 hover:decoration-current"
                  >
                    {pendingCount} в подборе, сумма изменится
                  </button>
                </span>
              ) : matchedCount === 0 ? (
                <span>Позиций в заявке: {totalCount}</span>
              ) : (
                <span>Итого по {totalCount} позициям</span>
              )}
            </div>
          </div>

          {invoice ? (
            <a
              href={`${import.meta.env.BASE_URL}materials/${invoice.filename}`}
              download={invoice.filename}
              onClick={() => setDownloadCount((count) => count + 1)}
              title={`Скачать ${invoice.filename} (${invoice.number})`}
              className="pressable inline-flex h-11 items-center gap-2.5 rounded-lg bg-cta px-4 text-sm font-medium whitespace-nowrap text-cta-ink hover:bg-cta-hover"
            >
              <span>Скачать счёт</span>
              <span
                key={downloadCount}
                className={downloadCount > 0 ? 'animate-download-arrow' : undefined}
              >
                <DownloadSimpleIcon size={17} weight="bold" />
              </span>
            </a>
          ) : (
            <span className="inline-flex h-11 items-center rounded-lg border border-line px-4 text-sm text-ink-muted">
              Счёт готовится
            </span>
          )}
        </div>
      </div>

      {/* Row 2: Clean inline lifecycle pipeline + orthogonal payment status */}
      <div className="mt-7 border-y border-line py-4">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <ol
            aria-label="Этапы обработки заявки"
            className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px]"
          >
            {PROCESSING_STAGES.map((stepId, index) => {
              const visual = getStepVisualState(stepId, stage)
              const meta = STAGE_METADATA[stepId]
              const isCurrent = visual === 'current'
              const isComplete = visual === 'complete'

              return (
                <li
                  key={stepId}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onStageSelect(stepId)}
                    className={`pressable inline-flex items-center gap-1.5 rounded-md py-0.5 text-left ${
                      isCurrent
                        ? 'font-semibold text-ink'
                        : isComplete
                          ? 'text-ink-secondary hover:text-ink'
                          : 'text-ink-muted hover:text-ink-secondary'
                    }`}
                  >
                    <span
                      className={`tabular grid size-4.5 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${
                        isComplete || isCurrent
                          ? 'bg-cta text-cta-ink'
                          : 'border border-line-strong text-ink-muted'
                      }`}
                    >
                      {isComplete ? <CheckIcon size={10} weight="bold" /> : index + 1}
                    </span>
                    <span>{meta.label}</span>
                  </button>

                  {index < PROCESSING_STAGES.length - 1 && (
                    <span aria-hidden="true" className="h-px w-4 bg-line-strong sm:w-6" />
                  )}
                </li>
              )
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            {invoice && (
              <>
                <span className="tabular font-mono text-xs text-ink-muted">
                  Счёт {invoice.number}
                </span>
                <span aria-hidden="true" className="text-line-strong">
                  ·
                </span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  stageMeta.paymentState === 'paid'
                    ? 'bg-paid-dot'
                    : stageMeta.paymentState === 'not_issued'
                      ? 'bg-ink-muted'
                      : 'bg-pending-dot'
                }`}
              />
              {stageMeta.paymentLabel}
            </span>
          </div>
        </div>

        <p className="mt-2.5 text-[13px] text-ink-secondary">{stageMeta.currentStateText}</p>
      </div>
    </section>
  )
}
