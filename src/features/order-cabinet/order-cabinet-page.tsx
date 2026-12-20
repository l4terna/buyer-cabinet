import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'
import { buildOrderSnapshot, DEFAULT_STAGE, type ProcessingStage } from '../../domain/order'
import { CabinetHeader } from './cabinet-header'
import { ItemsSection } from './items-section'
import { OrderSummary } from './order-summary'

export function OrderCabinetPage() {
  const { stage = DEFAULT_STAGE } = useSearch({ from: '/' })
  const navigate = useNavigate({ from: '/' })

  const snapshot = useMemo(() => buildOrderSnapshot(stage), [stage])

  const handleStageChange = useCallback(
    (nextStage: ProcessingStage) => {
      void navigate({
        search: nextStage === DEFAULT_STAGE ? {} : { stage: nextStage },
      })
    },
    [navigate],
  )

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md bg-cta px-3 py-2 text-xs font-medium text-cta-ink"
      >
        К заявке
      </a>

      <CabinetHeader />

      <main id="main" key={stage} className="mx-auto max-w-[1120px] px-4 pt-8 pb-12 sm:px-6 sm:pt-10">
        <OrderSummary snapshot={snapshot} onStageSelect={handleStageChange} />
        <ItemsSection snapshot={snapshot} />
      </main>

      <footer className="mx-auto max-w-[1120px] px-4 pb-10 text-xs text-ink-muted sm:px-6">
        Учебная заявка № {snapshot.number} · Реквизиты и счёт демонстрационные
      </footer>
    </div>
  )
}
