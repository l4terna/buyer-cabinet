import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import {
  buildOrderSnapshot,
  DEFAULT_STAGE,
  type LineFilter,
  type ProcessingStage,
} from '../../domain/order'
import { CabinetHeader } from './cabinet-header'
import { InvoiceCard } from './invoice-card'
import { ItemsSection } from './items-section'
import { OrderHero } from './order-hero'
import { PayerCard } from './payer-card'

export function OrderCabinetPage() {
  const { stage = DEFAULT_STAGE } = useSearch({ from: '/' })
  const navigate = useNavigate({ from: '/' })

  const [filter, setFilter] = useState<LineFilter>('all')
  const [query, setQuery] = useState('')
  const itemsSectionRef = useRef<HTMLElement>(null)

  const snapshot = useMemo(() => buildOrderSnapshot(stage), [stage])

  const handleStageChange = useCallback(
    (nextStage: ProcessingStage) => {
      setFilter('all')
      setQuery('')
      void navigate({
        search: nextStage === DEFAULT_STAGE ? {} : { stage: nextStage },
      })
    },
    [navigate],
  )

  const handleShowPending = useCallback(() => {
    setQuery('')
    setFilter('pending')
    itemsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-cta focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-cta-ink"
      >
        Перейти к содержанию заявки
      </a>

      <CabinetHeader
        orderNumber={snapshot.number}
        payerName={snapshot.payer.name}
        stage={stage}
        onStageChange={handleStageChange}
      />

      <main
        id="main"
        key={stage}
        className="mx-auto max-w-[1200px] space-y-5 px-4 py-6 sm:px-6 sm:py-7"
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_356px]">
          <OrderHero snapshot={snapshot} onStageSelect={handleStageChange} />
          <InvoiceCard snapshot={snapshot} onShowPending={handleShowPending} />
        </div>

        <PayerCard payer={snapshot.payer} />

        <ItemsSection
          snapshot={snapshot}
          filter={filter}
          onFilterChange={setFilter}
          query={query}
          onQueryChange={setQuery}
          sectionRef={itemsSectionRef}
        />
      </main>

      <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 pt-2 pb-10 text-xs text-ink-muted sm:px-6">
        <p>Прототип кабинета покупателя · Все реквизиты и счета учебные</p>
        <p className="hidden sm:block">
          Нажмите <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px]">/</kbd> для быстрого поиска по позициям
        </p>
      </footer>
    </div>
  )
}
