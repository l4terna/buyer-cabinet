import {
  CheckCircleIcon,
  CircleIcon,
  CircleDashedIcon,
  DownloadSimpleIcon,
} from '@phosphor-icons/react'
import { date, money, stages, type RequestView, type Stage } from './request'

const stepLabels = {
  received: 'Заявка получена',
  matching: 'Подбор товаров',
  ready: 'Предложение готово',
}

function Stepper({ stage }: { stage: Stage }) {
  const current = stages.indexOf(stage)
  return (
    <ol aria-label="Этапы обработки" className="steps">
      {stages.map((step, index) => {
        const done = index < current || stage === 'ready'
        const active = step === stage
        const Icon = done ? CheckCircleIcon : active ? CircleDashedIcon : CircleIcon
        return (
          <li key={step} aria-current={active ? 'step' : undefined}>
            <Icon
              size={21}
              weight={done ? 'fill' : 'regular'}
              className={done || active ? 'text-accent' : 'text-subtle'}
            />
            <span
              className={active ? 'font-semibold text-accent' : done ? 'text-main' : 'text-muted'}
            >
              {stepLabels[step]}
            </span>
            <span className="sr-only">
              {done ? ' — завершено' : active ? ' — сейчас' : ' — далее'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function Progress({ stage, view }: { stage: Stage; view: RequestView }) {
  if (stage === 'received') return 'Проверяем список перед подбором. Пока ничего делать не нужно.'
  if (stage === 'ready') return 'Все позиции подобраны. Проверьте цены и сроки отгрузки.'
  return (
    <>
      Подобрано {view.matchedCount} из {view.lines.length} позиций. Пока ничего делать не нужно.
    </>
  )
}

export function Summary({ stage, view }: { stage: Stage; view: RequestView }) {
  const { invoice, totalKopecks } = view
  return (
    <section aria-label="Обработка заявки и счёт" className="summary rounded-panel bg-surface">
      <div>
        <Stepper stage={stage} />
        <p className="mt-3 text-sm text-muted" role="status">
          <Progress stage={stage} view={view} />
        </p>
      </div>
      <div className="invoice">
        {invoice ? (
          <>
            <div>
              <p className="text-[26px] leading-tight font-semibold tracking-[-.035em] tabular-nums">
                {money(totalKopecks)}
              </p>
              <p className="mt-1 text-[13px] text-muted">
                {stage === 'ready' ? 'Итого по заявке' : 'Сумма может измениться'}
              </p>
            </div>
            <a
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[11px] bg-button px-4 text-sm font-semibold whitespace-nowrap text-white transition hover:brightness-95 active:scale-[.98]"
              href={`${import.meta.env.BASE_URL}invoices/${invoice.file}`}
              download={invoice.file}
              title={`Учебный PDF № ${invoice.number} от ${date(invoice.date)}. Оплата не требуется`}
            >
              <DownloadSimpleIcon weight="bold" size={19} />
              Скачать счёт
            </a>
          </>
        ) : (
          <p className="text-sm text-muted">Счёт появится после расчёта стоимости</p>
        )}
      </div>
    </section>
  )
}
