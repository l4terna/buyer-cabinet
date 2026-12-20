import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { filterOrderLines, type LineFilter, type OrderSnapshot } from '../../domain/order'
import { ItemCards } from './item-cards'
import { ItemsTable } from './items-table'

const FILTER_TABS: readonly { id: LineFilter; label: string }[] = [
  { id: 'all', label: 'Все позиции' },
  { id: 'matched', label: 'Подобраны' },
  { id: 'pending', label: 'В подборе' },
]

type ItemsSectionProps = {
  snapshot: OrderSnapshot
  filter: LineFilter
  onFilterChange: (filter: LineFilter) => void
  query: string
  onQueryChange: (query: string) => void
  sectionRef: React.RefObject<HTMLElement | null>
}

export function ItemsSection({
  snapshot,
  filter,
  onFilterChange,
  query,
  onQueryChange,
  sectionRef,
}: ItemsSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  const { visible, counts } = useMemo(
    () => filterOrderLines(snapshot.lines, filter, query),
    [snapshot.lines, filter, query],
  )

  useLayoutEffect(() => {
    const container = tabsRef.current
    const pill = pillRef.current
    if (!container || !pill) return

    const sync = () => {
      const active = container.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!active) return
      pill.style.width = `${active.offsetWidth}px`
      pill.style.transform = `translateX(${active.offsetLeft}px)`
    }

    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(container)
    return () => observer.disconnect()
  }, [filter, counts.all, counts.matched, counts.pending])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const isFiltered = filter !== 'all' || query.trim().length > 0

  return (
    <section
      ref={sectionRef}
      aria-label="Товарные позиции заявки"
      className="surface-card animate-enter overflow-hidden"
    >
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-semibold tracking-tight text-ink">Состав заявки</h2>

          <div
            ref={tabsRef}
            role="group"
            aria-label="Фильтр позиций"
            className="relative inline-flex items-center rounded-lg border border-line bg-subtle p-0.5"
          >
            <span
              ref={pillRef}
              aria-hidden="true"
              className="segment-indicator pointer-events-none absolute top-0.5 bottom-0.5 left-0 rounded-md bg-surface shadow-[var(--shadow-pill)]"
            />
            {FILTER_TABS.map(({ id, label }) => {
              const active = filter === id
              const count = counts[id]
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFilterChange(id)}
                  className={`pressable relative z-10 flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`tabular rounded-full px-1.5 py-0.2 text-[11px] ${
                      id === 'pending' && count > 0
                        ? 'bg-pending-bg text-pending-ink'
                        : active
                          ? 'bg-subtle text-ink-secondary'
                          : 'text-ink-muted/80'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlassIcon
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                onQueryChange('')
                inputRef.current?.blur()
              }
            }}
            aria-label="Поиск по наименованию или артикулу"
            placeholder="Поиск по названию или артикулу"
            className="h-9 w-full rounded-lg border border-line bg-canvas pr-8 pl-9 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                onQueryChange('')
                inputRef.current?.focus()
              }}
              aria-label="Очистить поиск"
              className="pressable absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-ink-muted hover:bg-subtle hover:text-ink"
            >
              <XIcon size={13} />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline-block"
            >
              /
            </kbd>
          )}
        </div>
      </div>

      <span className="sr-only" role="status">
        Показано позиций: {visible.length}
      </span>

      {visible.length > 0 ? (
        <>
          <ItemsTable lines={visible} snapshot={snapshot} isFiltered={isFiltered} />
          <ItemCards lines={visible} />
        </>
      ) : (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-medium text-ink">
            {query.trim()
              ? 'По запросу ничего не найдено'
              : filter === 'pending'
                ? 'Все позиции уже подобраны'
                : 'Подбор предложений ещё не завершён'}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {query.trim()
              ? 'Попробуйте изменить формулировку или очистить поиск.'
              : 'Переключите фильтр на «Все позиции», чтобы увидеть полный состав заявки.'}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                onFilterChange('all')
                onQueryChange('')
              }}
              className="pressable mt-4 inline-flex h-8 items-center rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink hover:border-line-strong hover:bg-subtle"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      )}
    </section>
  )
}
