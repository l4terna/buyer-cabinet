import { CaretDownIcon } from '@phosphor-icons/react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { Dialog } from '../../shared/ui/dialog'
import { Items } from './items'
import { defaultStage, parseStage, snapshot, stages, type RequestView, type Stage } from './request'
import { Summary } from './summary'

const demoOptions = {
  received: 'Заявка получена',
  matching: 'Подбор товаров',
  ready: 'Предложение готово',
}

export function RequestPage() {
  const { stage = defaultStage } = useSearch({ from: '/' })
  const view = snapshot(stage)
  return (
    <div className="frame">
      <a href="#main" className="sr-only focus:not-sr-only">
        К заявке
      </a>
      <header className="masthead">
        <span className="wordmark" role="img" aria-label="Створ" />
        <Payer buyer={view.buyer} />
      </header>
      <main id="main" key={stage}>
        <Summary stage={stage} view={view} />
        <Items view={view} />
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-6 text-[13px] text-muted">
        <p>{view.invoice ? 'Учебный счёт. Оплата не требуется.' : 'Учебная заявка'}</p>
        <DemoSelect stage={stage} />
      </footer>
    </div>
  )
}

function DemoSelect({ stage }: { stage: Stage }) {
  const navigate = useNavigate({ from: '/' })
  return (
    <label className="demo-select relative flex min-h-11 items-center gap-1.5 hover:text-accent">
      Демо · {demoOptions[stage]} <CaretDownIcon />
      <select
        aria-label="Сценарий демо"
        className="absolute inset-0 w-full cursor-pointer opacity-0"
        value={stage}
        onChange={(event) => {
          const value = parseStage(event.target.value)
          if (value) void navigate({ search: { stage: value } })
        }}
      >
        {stages.map((value) => (
          <option key={value} value={value}>
            {demoOptions[value]}
          </option>
        ))}
      </select>
    </label>
  )
}

function Payer({ buyer }: { buyer: RequestView['buyer'] }) {
  return (
    <Dialog
      title="Реквизиты плательщика"
      trigger={
        <>
          {buyer.name}
          <CaretDownIcon size={15} className="shrink-0" />
        </>
      }
    >
      <p className="mb-4 text-base font-medium">{buyer.name}</p>
      <dl className="divide-y divide-line border-t border-line text-sm">
        <div className="flex justify-between py-3">
          <dt className="text-muted">ИНН</dt>
          <dd>{buyer.inn}</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-muted">КПП</dt>
          <dd>{buyer.kpp}</dd>
        </div>
        <div className="pt-3">
          <dt className="mb-1 text-muted">Адрес</dt>
          <dd>{buyer.address}</dd>
        </div>
        <div className="mt-3 pt-3">
          <dt className="mb-1 text-muted">Электронная почта</dt>
          <dd>{buyer.email}</dd>
        </div>
      </dl>
    </Dialog>
  )
}
