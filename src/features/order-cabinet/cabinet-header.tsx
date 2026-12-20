import { MoonIcon, SlidersHorizontalIcon, SunIcon } from '@phosphor-icons/react'
import { useLayoutEffect, useRef } from 'react'
import {
  PROCESSING_STAGES,
  STAGE_METADATA,
  type ProcessingStage,
} from '../../domain/order'
import { useTheme } from '../../shared/hooks/use-theme'

type CabinetHeaderProps = {
  orderNumber: string
  payerName: string
  stage: ProcessingStage
  onStageChange: (stage: ProcessingStage) => void
}

export function CabinetHeader({
  orderNumber,
  payerName,
  stage,
  onStageChange,
}: CabinetHeaderProps) {
  const { theme, toggleTheme } = useTheme()
  const trackRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    const indicator = indicatorRef.current
    if (!track || !indicator) return

    const sync = () => {
      const active = track.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!active) return
      indicator.style.width = `${active.offsetWidth}px`
      indicator.style.transform = `translateX(${active.offsetLeft}px)`
    }

    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(track)
    return () => observer.disconnect()
  }, [stage])

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-lg bg-cta text-cta-ink"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="2.5" y="3" width="6" height="2" rx="1" fill="currentColor" />
              <rect x="2.5" y="7" width="11" height="2" rx="1" fill="var(--accent)" />
              <rect x="2.5" y="11" width="8" height="2" rx="1" fill="currentColor" />
            </svg>
          </span>
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="font-semibold tracking-tight whitespace-nowrap text-ink">
              Кабинет покупателя
            </span>
            <span aria-hidden="true" className="hidden text-line-strong sm:inline">
              /
            </span>
            <span className="tabular hidden truncate text-ink-muted sm:inline">
              Заявка № {orderNumber}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="hidden max-w-[220px] truncate rounded-full border border-line bg-subtle px-3 py-1 text-xs font-medium text-ink-secondary md:inline-block">
            {payerName}
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            className="pressable grid size-8 place-items-center rounded-lg border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
          >
            {theme === 'dark' ? (
              <SunIcon size={16} weight="bold" />
            ) : (
              <MoonIcon size={16} weight="bold" />
            )}
          </button>
        </div>
      </div>

      <div className="border-t border-line/70 bg-canvas/80">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <SlidersHorizontalIcon size={14} />
            <span>Состояние заявки (демо):</span>
          </div>

          <div
            ref={trackRef}
            role="group"
            aria-label="Переключение состояния заявки для демонстрации"
            className="relative grid grid-cols-2 gap-1 rounded-lg border border-line bg-subtle p-0.5 sm:inline-flex sm:items-center sm:gap-0"
          >
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="segment-indicator pointer-events-none absolute top-0.5 bottom-0.5 left-0 hidden rounded-md bg-surface shadow-[var(--shadow-pill)] sm:block"
            />
            {PROCESSING_STAGES.map((stageId, index) => {
              const active = stageId === stage
              const meta = STAGE_METADATA[stageId]
              return (
                <button
                  key={stageId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStageChange(stageId)}
                  className={`pressable relative z-10 flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap sm:justify-start ${
                    active
                      ? 'bg-surface text-ink shadow-[var(--shadow-pill)] sm:bg-transparent sm:shadow-none'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <span
                    className={`tabular text-[11px] ${
                      active ? 'text-accent' : 'text-ink-muted/80'
                    }`}
                  >
                    {index + 1}.
                  </span>
                  <span>{meta.shortLabel}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
