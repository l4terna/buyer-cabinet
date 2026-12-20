import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { filterOrderLines, type LineFilter, type OrderSnapshot } from '../../domain/order'
import { ItemCards } from './item-cards'
import { ItemsTable } from './items-table'

const FILTER_TABS: readonly { id: LineFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'matched', label: 'Подобраны' },
  { id: 'pending', label: 'В подборе' },
]

export function ItemsSection({ snapshot }: { snapshot: OrderSnapshot }) {
  const [filter, setFilter] = useState<LineFilter>('all')
  const [query, setQuery] = useState('')
  const [hasInteracted, setHasInteracted] = useState(false)
  const initialStageRef = useRef(snapshot.stage)
  const inputRef = useRef<HTMLInputElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLSpanElement>(null)

  const { visible, counts } = useMemo(
    () => filterOrderLines(snapshot.lines, filter, query),
    [snapshot.lines, filter, query],
  )

  useLayoutEffect(() => {
    const container = tabsRef.current
    const indicator = lineRef.current
    if (!container || !indicator) return

    const sync = () => {
      const active = container.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!active) return
      indicator.style.width = `${active.offsetWidth}px`
      indicator.style.transform = `translateX(${active.offsetLeft}px)`
    }

    sync()
    const raf = requestAnimationFrame(() => {
      indicator.dataset.ready = 'true'
    })
    const observer = new ResizeObserver(sync)
    observer.observe(container)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [filter, counts.all, counts.matched, counts.pending])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const isFiltered = filter !== 'all' || query.trim().length > 0
  const isInitialLoad = !hasInteracted && snapshot.stage === initialStageRef.current
  const cascadeKey = filter

  return (
    <section aria-label="Товарные позиции заявки" className="mt-7">
      <div className="enter-toolbar flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div
          ref={tabsRef}
          role="group"
          aria-label="Фильтр позиций"
          className="relative flex items-center gap-6"
        >
          <span
            ref={lineRef}
            aria-hidden="true"
            className="tab-underline pointer-events-none absolute bottom-0 left-0 h-0.5 bg-ink"
          />
          {FILTER_TABS.map(({ id, label }) => {
            const active = filter === id
            const count = counts[id]
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setHasInteracted(true)
                  setFilter(id)
                }}
                className={`pressable flex items-center gap-1.5 pb-3 text-sm font-medium whitespace-nowrap ${
                  active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`tabular text-xs transition-colors duration-200 ${
                    id === 'pending' && count > 0 ? 'text-pending-ink' : 'text-ink-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full pb-2 sm:w-64">
          <MagnifyingGlassIcon
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute top-[11px] left-2.5 text-ink-muted"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => {
              setHasInteracted(true)
              setQuery(event.target.value)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setQuery('')
                inputRef.current?.blur()
              }
            }}
            aria-label="Поиск по названию или артикулу"
            placeholder="Поиск по названию или SKU"
            className="search-input h-8.5 w-full rounded-lg border border-line bg-canvas pr-8 pl-8 text-[13px] text-ink placeholder:text-ink-muted focus:border-ink focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--ink-primary)_8%,transparent)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
              aria-label="Очистить поиск"
              className="clear-btn animate-pop pressable absolute top-1.5 right-1.5 grid size-5.5 place-items-center rounded text-ink-muted hover:text-ink"
            >
              <XIcon size={13} />
            </button>
          )}
        </div>
      </div>

      <span className="sr-only" role="status">
        Показано позиций: {visible.length}
      </span>

      {visible.length > 0 ? (
        <>
          <ItemsTable lines={visible} cascadeKey={cascadeKey} isInitialLoad={isInitialLoad} />
          <ItemCards lines={visible} cascadeKey={cascadeKey} isInitialLoad={isInitialLoad} />
        </>
      ) : (
        <div
          key={`${snapshot.stage}-${filter}-empty`}
          className="animate-swap border-y border-line py-12 text-center text-sm text-ink-muted"
        >
          <p>
            {query.trim()
              ? 'Ничего не найдено'
              : filter === 'pending'
                ? 'Все позиции подобраны'
                : 'Предложений пока нет'}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setHasInteracted(true)
                setFilter('all')
                setQuery('')
              }}
              className="mt-3 text-xs font-medium text-ink underline underline-offset-3"
            >
              Показать все позиции
            </button>
          )}
        </div>
      )}
    </section>
  )
}
