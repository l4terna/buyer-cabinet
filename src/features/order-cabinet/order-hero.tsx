import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  InfoIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import {
  getStepVisualState,
  PROCESSING_STAGES,
  STAGE_METADATA,
  type OrderSnapshot,
  type ProcessingStage,
} from '../../domain/order'
import { Badge, type BadgeTone } from '../../shared/ui/badge'
import { CopyButton } from '../../shared/ui/copy-button'

type OrderHeroProps = {
  snapshot: OrderSnapshot
  onStageSelect: (stage: ProcessingStage) => void
}

function processingBadgeTone(stage: ProcessingStage): BadgeTone {
  switch (stage) {
    case 'received':
      return 'neutral'
    case 'matching':
      return 'pending'
    case 'ready':
    case 'paid':
      return 'accent'
  }
}

function paymentBadgeTone(state: OrderSnapshot['stageMeta']['paymentState']): BadgeTone {
  switch (state) {
    case 'not_issued':
      return 'neutral'
    case 'unpaid_partial':
    case 'unpaid_final':
      return 'pending'
    case 'paid':
      return 'solid'
  }
}

export function OrderHero({ snapshot, onStageSelect }: OrderHeroProps) {
  const { stage, stageMeta, matchedCount, totalCount, lines } = snapshot
  const progressPercent = Math.round((matchedCount / Math.max(totalCount, 1)) * 100)

  return (
    <section
      aria-label="Статус и этапы обработки заявки"
      className="surface-card animate-enter flex flex-col justify-between p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="tabular text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                Заявка № {snapshot.number}
              </h1>
              <CopyButton value={snapshot.number} label="номер заявки" />
            </div>
            <p className="mt-1 text-sm text-ink-secondary">{stageMeta.summaryTitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={processingBadgeTone(stage)} dot>
              {stageMeta.badgeLabel}
            </Badge>
            <Badge tone={paymentBadgeTone(stageMeta.paymentState)}>
              <CreditCardIcon size={13} className="opacity-80" />
              {stageMeta.paymentLabel}
            </Badge>
          </div>
        </div>

        {/* 4-stage visual pipeline */}
        <div className="mt-6">
          <div className="mb-2.5 flex items-center justify-between text-xs text-ink-muted">
            <span className="font-medium text-ink-secondary">Этапы обработки заявки</span>
            <span className="tabular">
              Подобрано {matchedCount} из {totalCount} ({progressPercent}%)
            </span>
          </div>

          <ol
            aria-label="Жизненный цикл заявки"
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {PROCESSING_STAGES.map((stepId, index) => {
              const state = getStepVisualState(stepId, stage)
              const meta = STAGE_METADATA[stepId]
              const isCurrent = state === 'current'
              const isComplete = state === 'complete'

              return (
                <li key={stepId} aria-current={isCurrent ? 'step' : undefined}>
                  <button
                    type="button"
                    onClick={() => onStageSelect(stepId)}
                    className={`pressable flex w-full flex-col gap-2 rounded-xl border p-3 text-left ${
                      isCurrent
                        ? 'border-accent-border bg-accent-soft/70'
                        : isComplete
                          ? 'border-line bg-surface hover:border-line-strong'
                          : 'border-line/70 bg-subtle/40 hover:border-line'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`tabular grid size-5 place-items-center rounded-full text-[11px] font-semibold ${
                          isComplete
                            ? 'bg-cta text-cta-ink'
                            : isCurrent
                              ? 'bg-accent text-white'
                              : 'border border-line-strong bg-surface text-ink-muted'
                        }`}
                      >
                        {isComplete ? <CheckIcon size={11} weight="bold" /> : index + 1}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          isCurrent
                            ? 'text-accent'
                            : isComplete
                              ? 'text-ink-muted'
                              : 'text-ink-muted/70'
                        }`}
                      >
                        {isComplete ? 'Пройден' : isCurrent ? 'Сейчас' : 'Далее'}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium leading-snug ${
                        isCurrent || isComplete ? 'text-ink' : 'text-ink-muted'
                      }`}
                    >
                      {meta.label}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          {/* Per-position matching meter */}
          <div
            className="mt-3 flex gap-1"
            role="img"
            aria-label={`Прогресс подбора: ${matchedCount} из ${totalCount} позиций`}
          >
            {lines.map((line) => (
              <span
                key={line.id}
                title={`${line.clientName} — ${
                  line.status === 'matched' ? 'подобрано' : 'ожидает подбора'
                }`}
                className={`meter-cell h-1.5 flex-1 rounded-full ${
                  line.status === 'matched'
                    ? 'bg-accent'
                    : stage === 'matching'
                      ? 'bg-pending-border'
                      : 'bg-line'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Buyer guidance callout: now / next / action */}
      <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <InfoIcon size={13} />
            Что сейчас
          </div>
          <p className="text-[13px] leading-relaxed text-ink-secondary">
            {stageMeta.currentStateText}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <ArrowRightIcon size={13} />
            Что дальше
          </div>
          <p className="text-[13px] leading-relaxed text-ink-secondary">
            {stageMeta.nextStepText}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            {stageMeta.buyerActionTone === 'required' ? (
              <WarningCircleIcon size={13} className="text-accent" />
            ) : (
              <ClockIcon size={13} />
            )}
            Действие покупателя
          </div>
          <div
            className={`rounded-lg border px-3 py-2 text-[13px] font-medium leading-snug ${
              stageMeta.buyerActionTone === 'required'
                ? 'border-accent-border bg-accent-soft text-accent'
                : stageMeta.buyerActionTone === 'optional'
                  ? 'border-pending-border bg-pending-bg text-pending-ink'
                  : 'border-line bg-subtle/70 text-ink-secondary'
            }`}
          >
            {stageMeta.buyerActionLabel}
          </div>
        </div>
      </div>
    </section>
  )
}
