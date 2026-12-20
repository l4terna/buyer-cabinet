import { CaretDownIcon, CheckIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { type CSSProperties, useState } from 'react'
import { money, stages, type RequestView, type Stage } from './request'

const stepLabels = {
  received: 'Заявка получена',
  matching: 'Подбор товаров',
  ready: 'Предложение готово',
}

const actions = {
  received: 'Проверяем список. Подтверждать заявку не нужно.',
  matching:
    'Уточняем цену тройника DN160/110. После подбора сумма может измениться. Подтверждение пока не требуется.',
  ready: 'Сверьте товары и сроки отгрузки со своей заявкой.',
}

type SummaryProps = { stage: Stage; view: RequestView }

export function Summary({ stage, view }: SummaryProps) {
  const { invoice, matchedCount, lines, totalKopecks } = view
  const [expanded, setExpanded] = useState(false)
  const [downloadCount, setDownloadCount] = useState(0)
  return (
    <section className="summary" aria-label="Сводка по заявке">
      <div>
        <h1>Заявка № {view.number}</h1>
        {invoice && (
          <p className="summary-note">
            Счёт № {invoice.number}
            {view.paymentStatus === 'unpaid' && ' · Не оплачен'}
          </p>
        )}
      </div>
      <button
        type="button"
        className="progress"
        aria-expanded={expanded}
        aria-controls="history"
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setExpanded(false)
        }}
      >
        <span className="flex items-center justify-between gap-3">
          {stage === 'matching'
            ? `Подобрано ${matchedCount} из ${lines.length}`
            : stepLabels[stage]}
          <CaretDownIcon size={16} weight="bold" />
        </span>
        <span className="meter" aria-hidden="true">
          {lines.map((line, index) => (
            <span
              key={line.id}
              data-matched={Boolean(line.offer)}
              style={{ '--index': index } as CSSProperties}
            />
          ))}
        </span>
      </button>
      <div className="invoice">
        {invoice ? (
          <>
            <div>
              <strong>{money(totalKopecks)}</strong>
              <p className="summary-note">
                {stage === 'ready' ? 'Итого' : 'Без тройника DN160/110'}
              </p>
            </div>
            <a
              className="download"
              onClick={() => setDownloadCount((count) => count + 1)}
              href={`${import.meta.env.BASE_URL}materials/${invoice.filename}`}
              download={invoice.filename}
              title={`Учебный PDF № ${invoice.number}`}
            >
              Скачать счёт
              <span key={downloadCount} className={downloadCount ? 'download-feedback' : undefined}>
                <DownloadSimpleIcon weight="bold" size={18} />
              </span>
            </a>
          </>
        ) : (
          <p className="text-sm text-muted">Счёт пока не выставлен</p>
        )}
      </div>
      <div className="history-wrap" id="history" aria-hidden={!expanded}>
        <div className="overflow-hidden">
          <div className="history">
            <ol aria-label="Этапы обработки">
              {stages.map((step, index) => {
                const active = step === stage
                const complete = index < stages.indexOf(stage) || stage === 'ready'
                return (
                  <li key={step} aria-current={active ? 'step' : undefined}>
                    {complete ? (
                      <CheckIcon weight="bold" size={16} />
                    ) : (
                      <span aria-hidden="true">{index + 1}</span>
                    )}
                    {stepLabels[step]}
                    <span className="sr-only">
                      {complete ? ' — завершено' : active ? ' — сейчас' : ' — далее'}
                    </span>
                  </li>
                )
              })}
            </ol>
            <p>{actions[stage]}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
