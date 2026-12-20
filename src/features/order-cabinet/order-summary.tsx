import { CheckIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  formatRubles,
  getStepVisualState,
  PROCESSING_STAGES,
  STAGE_METADATA,
  type OrderSnapshot,
  type ProcessingStage,
} from '../../domain/order'
import { useAnimatedNumber } from '../../shared/hooks/use-animated-number'
import { useCopy } from '../../shared/hooks/use-copy'

type OrderSummaryProps = {
  snapshot: OrderSnapshot
  onStageSelect: (stage: ProcessingStage) => void
}

function CopyableValue({
  label,
  value,
  mono = false,
}: {
  label?: string
  value: string
  mono?: boolean
}) {
  const { copied, copy } = useCopy()

  return (
    <button
      type="button"
      onClick={() => void copy(value)}
      title={copied ? 'Скопировано' : `Скопировать ${label ?? value}`}
      className="pressable inline-flex items-center gap-1 rounded px-1 -mx-1 hover:bg-subtle"
    >
      {label && <span className="text-ink-muted">{label}</span>}
      <span
        className={
          mono ? 'tabular font-mono text-xs text-ink' : 'text-ink-secondary hover:text-ink'
        }
      >
        {value}
      </span>
      {copied && <CheckIcon size={12} weight="bold" className="animate-pop text-ink" />}
    </button>
  )
}

export function OrderSummary({ snapshot, onStageSelect }: OrderSummaryProps) {
  const { stage, stageMeta, payer, invoice, matchedCount, pendingCount, totalCount, totalKopecks } =
    snapshot
  const [downloadCount, setDownloadCount] = useState(0)
  const animatedTotal = useAnimatedNumber(totalKopecks, 340)

  const stepperRef = useRef<HTMLOListElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const list = stepperRef.current
    const pill = pillRef.current
    if (!list || !pill) return

    const sync = () => {
      const activeButton = list.querySelector<HTMLElement>('[aria-current="step"] button')
      if (!activeButton) return
      const listRect = list.getBoundingClientRect()
      const btnRect = activeButton.getBoundingClientRect()
      pill.style.width = `${btnRect.width}px`
      pill.style.height = `${btnRect.height}px`
      pill.style.transform = `translate(${btnRect.left - listRect.left}px, ${btnRect.top - listRect.top}px)`
      pill.style.opacity = '1'
    }

    sync()
    const raf = requestAnimationFrame(() => {
      pill.dataset.ready = 'true'
    })
    const observer = new ResizeObserver(sync)
    observer.observe(list)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [stage])

  const activeIndex = PROCESSING_STAGES.indexOf(stage)

  return (
    <section aria-label="Сводка по заявке">
      {/* Row 1: Order & Payer on left, Total & Invoice PDF on right */}
      <div className="enter-hero flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0">
          <h1 className="tabular text-[28px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[32px]">
            Заявка № {snapshot.number}
          </h1>

          <dl className="mt-2.5 flex flex-col gap-1 text-[13px] text-ink-secondary">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <div className="font-medium text-ink">
                <dt className="sr-only">Плательщик</dt>
                <dd>{payer.name}</dd>
              </div>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <div>
                <dt className="sr-only">ИНН</dt>
                <dd>
                  <CopyableValue label="ИНН" value={payer.inn} mono />
                </dd>
              </div>
              <div>
                <dt className="sr-only">КПП</dt>
                <dd>
                  <CopyableValue label="КПП" value={payer.kpp} mono />
                </dd>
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
              <div>
                <dt className="sr-only">Email</dt>
                <dd>
                  <CopyableValue value={payer.email} />
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-start lg:justify-end">
          <div className="lg:text-right">
            {matchedCount > 0 ? (
              <div className="tabular text-[28px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[32px]">
                {formatRubles(animatedTotal)}
              </div>
            ) : (
              <div className="animate-swap text-xl font-medium text-ink-muted">Идёт расчёт</div>
            )}

            <p key={`${matchedCount}-${pendingCount}`} className="animate-swap mt-1 text-xs text-ink-muted">
              {pendingCount > 0 && matchedCount > 0
                ? `Предварительно · ${matchedCount} из ${totalCount} позиций`
                : matchedCount === 0
                  ? `${totalCount} позиций в подборе`
                  : `Итого · все ${totalCount} позиций`}
            </p>
          </div>

          {invoice ? (
            <a
              href={`${import.meta.env.BASE_URL}materials/${invoice.filename}`}
              download={invoice.filename}
              onClick={() => setDownloadCount((count) => count + 1)}
              title={`Скачать ${invoice.filename} (${invoice.number})`}
              className="cta-download inline-flex h-11 items-center gap-2.5 rounded-lg bg-cta px-4 text-sm font-medium whitespace-nowrap text-cta-ink hover:bg-cta-hover"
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
            <span className="animate-swap inline-flex h-11 items-center rounded-lg border border-line px-4 text-sm text-ink-muted">
              Счёт готовится
            </span>
          )}
        </div>
      </div>

      {/* Row 2: Single interactive lifecycle stepper + separate payment status */}
      <div className="enter-stepper mt-7 border-y border-line py-4">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <ol
            ref={stepperRef}
            aria-label="Этапы обработки заявки"
            className="relative flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[13px]"
          >
            <span
              ref={pillRef}
              aria-hidden="true"
              className="step-pill pointer-events-none absolute top-0 left-0 rounded-md bg-subtle opacity-0"
            />
            {PROCESSING_STAGES.map((stepId, index) => {
              const visual = getStepVisualState(stepId, stage)
              const meta = STAGE_METADATA[stepId]
              const isCurrent = visual === 'current'
              const isComplete = visual === 'complete'
              const connectorFilled = index < activeIndex

              return (
                <li
                  key={stepId}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="relative z-10 flex items-center gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => onStageSelect(stepId)}
                    className={`pressable inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-left ${
                      isCurrent
                        ? 'font-semibold text-ink'
                        : isComplete
                          ? 'text-ink-secondary hover:text-ink'
                          : 'text-ink-muted hover:text-ink-secondary'
                    }`}
                  >
                    <span
                      className={`step-dot tabular grid size-4.5 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${
                        isComplete || isCurrent
                          ? 'bg-cta text-cta-ink'
                          : 'border border-line-strong text-ink-muted'
                      }`}
                    >
                      {isComplete ? (
                        <CheckIcon size={10} weight="bold" className="animate-pop" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span>{meta.label}</span>
                  </button>

                  {index < PROCESSING_STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="relative h-px w-3 overflow-hidden bg-line sm:w-5"
                    >
                      <span
                        className="step-connector-fill absolute inset-0 bg-ink"
                        style={{ transform: `scaleX(${connectorFilled ? 1 : 0})` }}
                      />
                    </span>
                  )}
                </li>
              )
            })}
          </ol>

          <div key={stage} className="animate-swap flex flex-wrap items-center gap-2 text-[13px]">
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
                className={`size-1.5 rounded-full transition-colors duration-300 ${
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

        <p key={stage} className="animate-swap mt-2.5 text-[13px] text-ink-secondary">
          {stageMeta.currentStateText}
        </p>
      </div>
    </section>
  )
}
