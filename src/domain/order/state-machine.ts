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
    label: 'Заявка принята',
    badgeLabel: 'Принята в работу',
    summaryTitle: 'Проверяем состав заявки',
    currentStateText:
      'Заявка зарегистрирована в учётной системе. Менеджер передал номенклатуру поставщикам для подбора позиций и расчёта цен.',
    nextStepText:
      'По мере получения ответов в таблице появятся предложенные аналоги, цены и сроки отгрузки, а затем — счёт.',
    buyerActionLabel: 'Действий не требуется',
    buyerActionTone: 'none',
    paymentState: 'not_issued',
    paymentLabel: 'Счёт ещё не выставлен',
  },
  matching: {
    id: 'matching',
    shortLabel: 'Подбор (9/10)',
    label: 'Подбор товаров',
    badgeLabel: 'Идёт подбор · 9 из 10',
    summaryTitle: 'Подобрано 9 из 10 позиций',
    currentStateText:
      'По девяти позициям уже подтверждены товары, цены и сроки отгрузки. Одна позиция ещё уточняется у поставщика.',
    nextStepText:
      'После подтверждения последней позиции обновим итоговую сумму и подготовим финальный счёт на весь заказ.',
    buyerActionLabel: 'Подтверждение не требуется · можно скачать предварительный счёт',
    buyerActionTone: 'optional',
    paymentState: 'unpaid_partial',
    paymentLabel: 'Предварительный счёт · Не оплачен',
  },
  ready: {
    id: 'ready',
    shortLabel: 'Предложение готово',
    label: 'Предложение готово',
    badgeLabel: 'Все 10 позиций подобраны',
    summaryTitle: 'Подбор завершён — счёт готов',
    currentStateText:
      'Все 10 позиций заявки оценены и сопоставлены с товарами поставщика. Сформирован итоговый счёт на полную сумму.',
    nextStepText:
      'После поступления оплаты заказ сразу перейдёт в комплектацию и отгрузку по указанным срокам.',
    buyerActionLabel: 'Требуется действие: проверьте состав и оплатите счёт',
    buyerActionTone: 'required',
    paymentState: 'unpaid_final',
    paymentLabel: 'Итоговый счёт · Ожидает оплаты',
  },
  paid: {
    id: 'paid',
    shortLabel: 'В отгрузке',
    label: 'Оплачена, в отгрузке',
    badgeLabel: 'Передана в отгрузку',
    summaryTitle: 'Оплата получена, комплектуем заказ',
    currentStateText:
      'Поступление средств по счёту подтверждено. Позиции зарезервированы на складе и переданы в комплектацию.',
    nextStepText:
      'Отгрузка начнётся по срокам позиций (2–3 и 5–7 рабочих дней). Закрывающие документы придут на почту плательщика.',
    buyerActionLabel: 'Действий не требуется',
    buyerActionTone: 'none',
    paymentState: 'paid',
    paymentLabel: 'Счёт оплачен',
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
