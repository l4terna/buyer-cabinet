import { PROCESSING_STAGES, type ProcessingStage, type StageMetadata } from './types'

export const DEFAULT_STAGE: ProcessingStage = 'matching'

export function parseStage(value: unknown): ProcessingStage | undefined {
  if (typeof value !== 'string') return undefined
  return PROCESSING_STAGES.find((stage) => stage === value)
}

export const STAGE_METADATA: Record<ProcessingStage, StageMetadata> = {
  received: {
    id: 'received',
    shortLabel: 'Принята',
    label: 'Принята',
    badgeLabel: 'Принята',
    summaryTitle: 'Заявка получена, подбираем предложения',
    currentStateText:
      'Запросили цены у поставщиков. Действий не требуется — счёт появится после подбора.',
    nextStepText: 'Подбор позиций и расчёт цен',
    buyerActionLabel: 'Действий не требуется',
    buyerActionTone: 'none',
    paymentState: 'not_issued',
    paymentLabel: 'Счёт не выставлен',
  },
  matching: {
    id: 'matching',
    shortLabel: 'Подбор 9/10',
    label: 'Подбор товаров',
    badgeLabel: 'Подбор · 9 из 10',
    summaryTitle: 'Подобрано 9 из 10 позиций',
    currentStateText:
      'Уточняем тройник DN160/110 (4 шт.) — итог изменится. Счёт на 9 позиций готов, подтверждение не нужно.',
    nextStepText: 'Финальный счёт после подбора 10-й позиции',
    buyerActionLabel: 'Подтверждение не требуется',
    buyerActionTone: 'optional',
    paymentState: 'unpaid_partial',
    paymentLabel: 'Не оплачен',
  },
  ready: {
    id: 'ready',
    shortLabel: 'Готово',
    label: 'Предложение готово',
    badgeLabel: 'Все 10 подобраны',
    summaryTitle: 'Все 10 позиций подобраны',
    currentStateText:
      'Сверьте состав и сроки отгрузки, затем оплатите итоговый счёт — после оплаты запустим отгрузку.',
    nextStepText: 'Оплата и передача в комплектацию',
    buyerActionLabel: 'Проверьте и оплатите счёт',
    buyerActionTone: 'required',
    paymentState: 'unpaid_final',
    paymentLabel: 'Ожидает оплаты',
  },
  paid: {
    id: 'paid',
    shortLabel: 'В отгрузке',
    label: 'В отгрузке',
    badgeLabel: 'В отгрузке',
    summaryTitle: 'Оплата получена, комплектуем заказ',
    currentStateText:
      'Заказ передан на склад по указанным срокам отгрузки. Действий от вас не требуется.',
    nextStepText: 'Отгрузка и закрывающие документы на почту',
    buyerActionLabel: 'Действий не требуется',
    buyerActionTone: 'none',
    paymentState: 'paid',
    paymentLabel: 'Оплачен',
  },
}

export type StepVisualState = 'complete' | 'current' | 'upcoming'

export function getStepVisualState(
  step: ProcessingStage,
  activeStage: ProcessingStage,
): StepVisualState {
  const stepIdx = PROCESSING_STAGES.indexOf(step)
  const activeIdx = PROCESSING_STAGES.indexOf(activeStage)
  if (activeStage === 'paid') {
    return stepIdx === activeIdx ? 'current' : 'complete'
  }
  if (stepIdx < activeIdx) return 'complete'
  if (stepIdx === activeIdx) return 'current'
  return 'upcoming'
}
