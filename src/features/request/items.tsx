import {
  ArrowBendDownRightIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  TruckIcon,
  XIcon,
} from '@phosphor-icons/react'
import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { lineTotal, money, type Line, type RequestView } from './request'

const filters = [
  { id: 'all', label: 'Все позиции' },
  { id: 'matched', label: 'Подобраны' },
  { id: 'pending', label: 'В подборе' },
] as const

type Filter = (typeof filters)[number]['id']

function normalize(value: string) {
  return value.trim().toLowerCase().replaceAll('ё', 'е')
}

export function Items({ view }: { view: RequestView }) {
  const [filter, setFilter] = useState<Filter>('all')
  const filterBar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const bar = filterBar.current!
    const selected = bar.querySelector<HTMLElement>('[aria-pressed=true]')!
    function positionIndicator() {
      bar.style.setProperty('--tab-start', selected.offsetLeft + 'px')
      bar.style.setProperty('--tab-width', selected.offsetWidth + 'px')
    }
    positionIndicator()
    const observer = new ResizeObserver(positionIndicator)
    observer.observe(bar)
    observer.observe(selected)
    return () => observer.disconnect()
  }, [filter])

  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  function closeSearch() {
    setQuery('')
    setSearchOpen(false)
    requestAnimationFrame(() => {
      if (toggle.current?.offsetWidth) toggle.current.focus()
      else input.current?.focus()
    })
  }
  const term = normalize(query)
  const results = view.lines.filter(
    (line) =>
      normalize(line.requested).includes(term) || normalize(line.offer?.name ?? '').includes(term),
  )
  const groups = {
    all: results,
    matched: results.filter((line) => line.offer),
    pending: results.filter((line) => !line.offer),
  }
  const lines = groups[filter]

  return (
    <section aria-label="Позиции заявки">
      <div className="toolbar" data-search={searchOpen || Boolean(query)}>
        <div
          ref={filterBar}
          className="filters relative flex items-center gap-4 sm:gap-7"
          role="group"
          aria-label="Фильтр позиций"
        >
          {filters.map(({ id, label }) => (
            <button
              type="button"
              className="filter"
              key={id}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}{' '}
              {id === 'pending' && groups.pending.length > 0 && (
                <span className="text-[13px] text-accent">{groups.pending.length}</span>
              )}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="open-search grid size-10 shrink-0 place-items-center min-[621px]:hidden"
          hidden={searchOpen || Boolean(query)}
          aria-label="Открыть поиск"
          ref={toggle}
          onClick={() => {
            flushSync(() => setSearchOpen(true))
            input.current?.focus()
          }}
        >
          <MagnifyingGlassIcon size={19} />
        </button>
        <div className="search-wrap">
          <div className="search">
            <label htmlFor="find-product" className="cursor-text">
              <MagnifyingGlassIcon size={18} />
            </label>
            <input
              id="find-product"
              ref={input}
              onKeyDown={(event) => {
                if (event.key === 'Escape') closeSearch()
              }}
              aria-label="Поиск по товарам"
              className="w-full min-w-0 text-main placeholder:text-muted focus-visible:outline-none"
              placeholder="Поиск"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {(query || searchOpen) && (
              <button
                type="button"
                className="clear-search"
                aria-label="Очистить поиск"
                onClick={closeSearch}
              >
                <XIcon size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
      <span className="sr-only" role="status">
        Показано позиций: {lines.length}
      </span>
      {lines.length ? (
        <table className="products" role="table" aria-label="Товары по заявке">
          <thead role="rowgroup">
            <tr role="row">
              {['В заявке', 'Предложение поставщика', 'Кол-во', 'Цена', 'Сумма', 'Отгрузка'].map(
                (title) => (
                  <th scope="col" role="columnheader" key={title}>
                    {title}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody key={lines.map((line) => line.id).join(',')} role="rowgroup">
            {lines.map((line, index) => (
              <ProductRow key={line.id} line={line} index={index} />
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty-results border-b border-line py-10 text-center text-muted">
          {term
            ? 'Ничего не найдено'
            : filter === 'pending'
              ? 'Все позиции подобраны'
              : 'Пока нет предложений'}
        </p>
      )}
    </section>
  )
}

function ProductRow({ line, index }: { line: Line; index: number }) {
  const { offer } = line
  const total = lineTotal(line)
  // The catalogue sheet has five columns and two rows in request ID order.
  const tile = line.id - 1
  const imagePosition = `${(tile % 5) * 25}% ${Math.floor(tile / 5) * 100}%`
  return (
    <tr role="row" data-pending={!offer} style={{ '--index': index } as CSSProperties}>
      <td role="cell">
        <div className="product-name">
          <span
            aria-hidden="true"
            className="product-photo"
            style={{ backgroundPosition: imagePosition }}
          />
          <span>{line.requested}</span>
        </div>
      </td>
      <td role="cell">
        {offer ? (
          <span className="flex items-start gap-1.5">
            <ArrowBendDownRightIcon className="mobile mt-0.5 shrink-0" size={15} />
            {offer.name}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-pending">
            <ClockIcon size={17} />
            Ожидает подбора
          </span>
        )}
      </td>
      <td role="cell">
        {line.quantity} {line.unit}
      </td>
      <td role="cell">
        {offer && <span className="mobile">×</span>}
        {offer ? money(offer.unitPriceKopecks) : '—'}
      </td>
      <td role="cell">{total === null ? '—' : money(total)}</td>
      <td role="cell">
        <TruckIcon className="mobile" size={16} aria-label="Отгрузка" />
        {offer?.shipping ? (
          <span className="shipping">
            {offer.shipping.replace('-', '–').replace('рабочих', 'раб.')}
          </span>
        ) : offer ? (
          'Уточняется'
        ) : (
          '—'
        )}
      </td>
    </tr>
  )
}
