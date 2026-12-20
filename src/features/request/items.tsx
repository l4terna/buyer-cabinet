import {
  ArrowBendDownRightIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  XIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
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
  const [query, setQuery] = useState('')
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
    <section aria-label="Позиции заявки" className="mt-6 sm:mt-8">
      <div className="toolbar">
        <div className="flex items-center gap-4 sm:gap-7" role="group" aria-label="Фильтр позиций">
          {filters.map(({ id, label }) => (
            <button
              type="button"
              className="filter"
              key={id}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label} <span>{groups[id].length}</span>
            </button>
          ))}
        </div>
        <div className="search">
          <MagnifyingGlassIcon size={18} />
          <input
            aria-label="Поиск по товарам"
            className="w-full min-w-0 text-main placeholder:text-muted focus-visible:outline-none"
            placeholder="Найти товар"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" aria-label="Очистить поиск" onClick={() => setQuery('')}>
              <XIcon size={16} />
            </button>
          )}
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
          <tbody role="rowgroup">
            {lines.map((line) => (
              <ProductRow key={line.id} line={line} />
            ))}
          </tbody>
        </table>
      ) : (
        <p className="border-b border-line py-10 text-center text-muted">
          {term
            ? 'По этому запросу товаров нет'
            : filter === 'pending'
              ? 'Все позиции подобраны'
              : 'Пока нет предложений'}
        </p>
      )}
      {view.invoice && (
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 text-sm text-muted">
          <p>Учебный счёт № {view.invoice.number} · Оплата не требуется</p>
          <p className="flex items-baseline gap-4">
            {view.matchedCount < view.lines.length ? 'За подобранные позиции' : 'Итого по заявке'}
            <strong className="text-xl font-semibold tracking-tight text-main tabular-nums">
              {money(view.totalKopecks)}
            </strong>
          </p>
        </div>
      )}
    </section>
  )
}

function ProductRow({ line }: { line: Line }) {
  const { offer } = line
  const total = lineTotal(line)
  // The catalogue sheet has five columns and two rows in request ID order.
  const index = line.id - 1
  const imagePosition = `${(index % 5) * 25}% ${Math.floor(index / 5) * 100}%`
  return (
    <tr role="row">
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
        <span className="mobile">Кол-во</span>
        {line.quantity} {line.unit}
      </td>
      <td role="cell">
        <span className="mobile">Цена</span>
        {offer ? money(offer.unitPriceKopecks) : '—'}
      </td>
      <td role="cell">
        <span className="mobile">Сумма</span>
        {total === null ? '—' : money(total)}
      </td>
      <td role="cell">
        <span className="mobile">Отгрузка</span>
        {offer ? (offer.shipping ?? 'Уточняется') : '—'}
      </td>
    </tr>
  )
}
