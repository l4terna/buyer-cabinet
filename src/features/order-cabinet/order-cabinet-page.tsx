import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import {
  buildOrderSnapshot,
  DEFAULT_STAGE,
  type LineFilter,
  type ProcessingStage,
} from '../../domain/order'
import { CabinetHeader } from './cabinet-header'
import { ItemsSection } from './items-section'
import { OrderSummary } from './order-summary'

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
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md bg-cta px-3 py-2 text-xs font-medium text-cta-ink"
      >
        К заявке
      </a>

      <CabinetHeader stage={stage} onStageChange={handleStageChange} />

      <main id="main" key={stage} className="mx-auto max-w-[1120px] px-4 pt-8 pb-12 sm:px-6 sm:pt-10">
        <OrderSummary
          snapshot={snapshot}
          onStageSelect={handleStageChange}
          onShowPending={handleShowPending}
        />

        <ItemsSection
          snapshot={snapshot}
          filter={filter}
          onFilterChange={setFilter}
          query={query}
          onQueryChange={setQuery}
          sectionRef={itemsSectionRef}
        />
      </main>

      <footer className="mx-auto max-w-[1120px] px-4 pb-10 text-xs text-ink-muted sm:px-6">
        Учебная заявка № {snapshot.number} · Реквизиты и счёт демонстрационные
      </footer>
    </div>
  )
}
