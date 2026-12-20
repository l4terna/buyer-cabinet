import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { useTheme } from '../../shared/hooks/use-theme'

export function CabinetHeader() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="enter-header border-b border-line bg-canvas">
      <div className="mx-auto flex h-12 max-w-[1120px] items-center justify-between px-4 sm:px-6">
        <span className="text-sm font-semibold tracking-tight text-ink">Кабинет покупателя</span>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
          title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          className="pressable grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-subtle hover:text-ink"
        >
          <span key={theme} className="animate-theme-icon grid place-items-center">
            {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
          </span>
        </button>
      </div>
    </header>
  )
}
