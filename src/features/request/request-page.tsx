import {
  BuildingsIcon,
  CaretDownIcon,
  SlidersHorizontalIcon,
  StackIcon,
} from '@phosphor-icons/react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { Dialog } from '../../shared/ui/dialog'
import { Items } from './items'
import {
  date,
  defaultStage,
  parseStage,
  snapshot,
  stages,
  type RequestView,
  type Stage,
} from './request'
import { Summary } from './summary'

const demoOptions = {
  received: 'Заявка получена',
  matching: 'Подбираем товары',
  ready: 'Предложение готово',
}

export function RequestPage() {
  const { stage = defaultStage } = useSearch({ from: '/' })
  const view = snapshot(stage)
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only">
        К заявке
      </a>
      <header className="border-b border-line">
        <div className="frame flex min-h-16 items-center gap-2 text-sm min-[380px]:gap-4">
          <div className="mr-auto flex items-center gap-1.5 text-[23px] font-bold tracking-[-.05em]">
            <StackIcon weight="fill" size={32} className="text-accent" />
            Створ
          </div>
          <DemoSelect stage={stage} />
          <span className="h-5 w-px bg-line" />
          <Payer buyer={view.buyer} />
        </div>
      </header>
      <main id="main" className="frame pt-7 pb-14 sm:pt-10">
        <div className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 sm:mb-6">
          <h1 className="text-[30px] leading-tight font-bold tracking-[-.04em] sm:text-[36px]">
            Заявка № {view.number}
          </h1>
          <time className="text-[15px] text-muted" dateTime={view.receivedAt}>
            от {date(view.receivedAt)}
          </time>
        </div>
        <Summary stage={stage} view={view} />
        <Items key={stage} view={view} />
      </main>
    </>
  )
}

function DemoSelect({ stage }: { stage: Stage }) {
  const navigate = useNavigate({ from: '/' })
  return (
    <label className="relative flex min-h-11 items-center gap-1.5 text-muted hover:text-main focus-within:text-accent">
      <SlidersHorizontalIcon size={19} className="hidden min-[380px]:block" />
      Демо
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
          <BuildingsIcon size={20} />
          <span className="hidden sm:inline">{buyer.name}</span>
          <span className="sm:hidden">Плательщик</span>
          <CaretDownIcon size={14} weight="bold" className="hidden sm:inline" />
        </>
      }
    >
      <p className="mb-3 text-base font-medium">{buyer.name}</p>
      <dl className="divide-y divide-line rounded-xl bg-surface px-4 text-sm">
        <div className="flex justify-between py-3">
          <dt className="text-muted">ИНН</dt>
          <dd>{buyer.inn}</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-muted">КПП</dt>
          <dd>{buyer.kpp}</dd>
        </div>
        <div className="py-3">
          <dt className="mb-1 text-muted">Юридический адрес</dt>
          <dd>{buyer.address}</dd>
        </div>
      </dl>
    </Dialog>
  )
}
