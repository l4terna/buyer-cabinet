import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { PROCESSING_STAGES, STAGE_METADATA, type ProcessingStage } from '../../domain/order'
import { useTheme } from '../../shared/hooks/use-theme'

type CabinetHeaderProps = {
  stage: ProcessingStage
  onStageChange: (stage: ProcessingStage) => void
}

export function CabinetHeader({ stage, onStageChange }: CabinetHeaderProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="border-b border-line bg-canvas">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className="text-sm font-semibold tracking-tight text-ink">Кабинет покупателя</span>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Сценарий заявки"
            className="inline-flex items-center rounded-lg bg-subtle p-0.5"
          >
            {PROCESSING_STAGES.map((stageId) => {
              const active = stageId === stage
              return (
                <button
                  key={stageId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStageChange(stageId)}
                  className={`pressable rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    active
                      ? 'bg-canvas text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {STAGE_METADATA[stageId].shortLabel}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            className="pressable grid size-7.5 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-subtle hover:text-ink"
          >
            {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
          </button>
        </div>
      </div>
    </header>
  )
}
