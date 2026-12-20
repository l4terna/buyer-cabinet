import { useEffect, useState } from 'react'
import {
  Building2, Check, ChevronDown, Download,
  FileText, Info, Layers3, Package, Timer,
} from 'lucide-react'
import {
  date, defaultStage, lineTotal, money, parseStage, snapshot, stages,
  type Line, type Stage,
} from './request'

const stageCopy = {
  received: {
    label: 'Заявка получена',
    step: 'Заявка получена',
    nextTitle: 'Дальше начнём подбор',
    next: 'Уточним наличие и цены у поставщиков. От вас пока ничего не требуется.',
    invoiceNote: 'Счёт появится после расчёта предложения.',
  },
  matching: {
    label: 'Подбираем товары',
    step: 'Подбор товаров',
    nextTitle: 'Подбираем последнюю позицию',
    next: 'Уточняем цену и срок отгрузки. От вас пока ничего не требуется.',
    invoiceNote: 'Счёт за 9 позиций. Итог может измениться.',
  },
  ready: {
    label: 'Предложение готово',
    step: 'Предложение готово',
    nextTitle: 'Можно проверить предложение',
    next: 'Проверьте товары и сроки. Счёт доступен для сверки.',
    invoiceNote: 'В счёт включены все позиции заявки.',
  },
} satisfies Record<Stage, {
  label: string
  step: string
  nextTitle: string
  next: string
  invoiceNote: string
}>

function getStage(): Stage {
  return parseStage(new URLSearchParams(window.location.search).get('stage')) ?? defaultStage
}

type View = ReturnType<typeof snapshot>

export function App() {
  const [stage, setStage] = useState(getStage)
  const view = snapshot(stage)

  useEffect(() => {
    const onPopState = () => setStage(getStage())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function selectStage(nextStage: Stage) {
    if (nextStage === stage) return
    const url = new URL(window.location.href)
    url.searchParams.set('stage', nextStage)
    window.history.pushState(null, '', url)
    setStage(nextStage)
  }

  return (
    <>
      <a className="skip-link" href="#main">К заявке</a>
      <header className="site-header">
        <div className="container header-content">
          <div className="brand">
            <span className="brand-icon"><Package size={23} strokeWidth={1.75} /></span>
            <span className="brand-name">Створ</span>
            <span className="brand-context">Кабинет покупателя</span>
          </div>
          <a className="header-account" href="#payer" aria-label={`Реквизиты плательщика — ${view.buyer.name}`}>
            <span className="account-icon"><Building2 size={17} /></span>
            <span>{view.buyer.name}</span>
          </a>
        </div>
      </header>

      <main className="container main" id="main">
        <div className="page-heading">
          <div>
            <h1>Заявка № {view.number}</h1>
            <p className="request-date">От <time dateTime={view.receivedAt}>{date(view.receivedAt)}</time></p>
          </div>
          <label className="scenario">
            <span className="scenario-label">Сценарий демо</span>
            <span className="scenario-control">
              <Layers3 size={16} className="scenario-icon" aria-hidden="true" />
              <select value={stage} onChange={event => {
                const value = parseStage(event.target.value)
                if (value) selectStage(value)
              }}>
                {stages.map(value => (
                  <option value={value} key={value}>{stageCopy[value].label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="select-chevron" aria-hidden="true" />
            </span>
          </label>
        </div>

        <div className="dashboard">
          <Processing stage={stage} matchedCount={view.matchedCount} lineCount={view.lines.length} />
          <InvoiceCard stage={stage} view={view} />
          <Items key={stage} lines={view.lines} matchedCount={view.matchedCount} totalKopecks={view.totalKopecks} />
          <BuyerCard buyer={view.buyer} />
        </div>
      </main>

      <footer className="container footer">
        <span><Package size={15} /> Створ</span>
        <span>Демонстрационный кабинет · Все данные учебные</span>
      </footer>
    </>
  )
}

function Processing({ stage, matchedCount, lineCount }: {
  stage: Stage
  matchedCount: number
  lineCount: number
}) {
  const activeIndex = stages.indexOf(stage)
  const copy = stageCopy[stage]

  return (
    <section className="card processing" aria-labelledby="processing-title">
      <div className="card-heading">
        <h2 id="processing-title">Обработка заявки</h2>
        <span className="progress-count" aria-live="polite">
          <span /> {matchedCount} из {lineCount} подобрано
        </span>
      </div>
      <ol className="stepper" aria-label="Этапы обработки">
        {stages.map((step, index) => {
          const state = index < activeIndex ? 'complete' : index === activeIndex ? 'active' : 'upcoming'
          return (
            <li className={state} key={step} aria-current={state === 'active' ? 'step' : undefined}>
              <span className="step-marker" aria-hidden="true">
                {state === 'complete' ? <Check size={17} strokeWidth={2.6} /> : <span>{index + 1}</span>}
              </span>
              <span className="step-label">{stageCopy[step].step}</span>
              <span className="sr-only">{state === 'complete' ? ' — завершён' : state === 'upcoming' ? ' — впереди' : ''}</span>
            </li>
          )
        })}
      </ol>
      <div className="next-action">
        <span className="next-icon"><Info size={19} /></span>
        <div>
          <h3>{copy.nextTitle}</h3>
          <p>{copy.next}</p>
        </div>
      </div>
    </section>
  )
}

function InvoiceCard({ stage, view }: { stage: Stage, view: View }) {
  const invoice = view.invoice
  return (
    <section className="invoice" aria-labelledby="invoice-title">
      <div className="invoice-heading">
        <span className="invoice-icon"><FileText size={19} strokeWidth={1.8} /></span>
        <h2 id="invoice-title">Счёт по заявке</h2>
      </div>
      <div className="invoice-value">
        {invoice ? money(view.totalKopecks) : 'Готовим счёт'}
      </div>
      <p className="invoice-meta">
        {invoice && <span>№ {invoice.number} · <time dateTime={invoice.date}>{date(invoice.date)}</time></span>}
        <span>{stageCopy[stage].invoiceNote}</span>
      </p>
      {invoice && (
        <a className="download" href={`${import.meta.env.BASE_URL}invoices/${invoice.file}`} download={invoice.file}>
          <Download size={18} />
          Скачать счёт
          <span>PDF</span>
        </a>
      )}
      <p className="invoice-disclaimer">{invoice ? 'Учебный счёт · Оплата не требуется' : 'От вас пока не требуется действий'}</p>
    </section>
  )
}

const filters = [
  { id: 'all', label: 'Все' },
  { id: 'matched', label: 'Подобраны' },
  { id: 'pending', label: 'Ожидают подбора' },
] as const

type Filter = typeof filters[number]['id']

function Items({ lines, matchedCount, totalKopecks }: {
  lines: Line[]
  matchedCount: number
  totalKopecks: number
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const pendingCount = lines.length - matchedCount
  const counts = { all: lines.length, matched: matchedCount, pending: pendingCount }
  const visibleLines = filter === 'all' ? lines : lines.filter(line => Boolean(line.offer) === (filter === 'matched'))

  return (
    <section className="card items" aria-labelledby="items-title">
      <div className="items-heading">
        <h2 id="items-title">Позиции заявки</h2>
        <div className="filters" role="group" aria-label="Фильтр позиций">
          {filters.map(({ id, label }) => (
            <button type="button" className="filter" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span>{counts[id]}</span>
            </button>
          ))}
        </div>
      </div>
      <span className="sr-only" role="status">Показано позиций: {visibleLines.length}</span>
      {visibleLines.length > 0 ? (
        <table className="items-table" role="table" aria-label="Товары по заявке">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Товар</th>
              <th scope="col" role="columnheader">Кол-во</th>
              <th scope="col" role="columnheader">Цена</th>
              <th scope="col" role="columnheader">Сумма</th>
              <th scope="col" role="columnheader">Отгрузка</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {visibleLines.map(line => <ItemRow key={line.id} line={line} />)}
          </tbody>
        </table>
      ) : <p className="empty-items">{filter === 'pending' ? 'Все позиции подобраны.' : 'Подобранные товары появятся здесь.'}</p>}

      <div className="items-total">
        <div>
          <h3>{pendingCount > 0 ? 'Промежуточный итог' : 'Итог по заявке'}</h3>
          <p>{matchedCount === 0
            ? 'Рассчитаем после подбора товаров'
            : pendingCount > 0
              ? 'Сумма за подобранные позиции'
              : `С учётом всех ${lines.length} позиций`}</p>
        </div>
        <strong>{matchedCount > 0 ? money(totalKopecks) : '—'}</strong>
      </div>
    </section>
  )
}

function ItemRow({ line }: { line: Line }) {
  const { offer } = line
  const total = lineTotal(line)

  return (
    <tr role="row">
      <td className="item-product" role="cell">
        <span className="item-index" aria-hidden="true">{String(line.id).padStart(2, '0')}</span>
        <div className="item-description">
          <span className="requested">{line.requested}</span>
          {offer ? (
            <span className="offered"><span>Предложение</span> {offer.name}</span>
          ) : (
            <span className="pending-tag"><Timer size={14} /> Ожидает подбора</span>
          )}
        </div>
      </td>
      <td className="metric" role="cell">
        <span className="mobile-label" aria-hidden="true">Количество</span>
        <span>{line.quantity} {line.unit}</span>
      </td>
      <td className="metric" role="cell">
        <span className="mobile-label" aria-hidden="true">Цена</span>
        {offer ? <span>{money(offer.unitPriceKopecks)}</span> : <Dash label="Цена появится после подбора" />}
      </td>
      <td className="metric line-total" role="cell">
        <span className="mobile-label" aria-hidden="true">Сумма</span>
        {total !== null ? <span>{money(total)}</span> : <Dash label="Сумма появится после подбора" />}
      </td>
      <td className="metric shipping" role="cell">
        <span className="mobile-label" aria-hidden="true">Отгрузка</span>
        {offer ? <span>{offer.shipping ?? 'Уточняется'}</span> : <Dash label="Срок появится после подбора" />}
      </td>
    </tr>
  )
}

function Dash({ label }: { label: string }) {
  return <span className="dash"><span aria-hidden="true">—</span><span className="sr-only">{label}</span></span>
}

function BuyerCard({ buyer }: { buyer: View['buyer'] }) {
  return (
    <section className="card buyer" id="payer" aria-labelledby="buyer-title" tabIndex={-1}>
      <div className="buyer-heading">
        <span className="buyer-icon"><Building2 size={19} /></span>
        <h2 id="buyer-title">Реквизиты плательщика</h2>
      </div>
      <dl>
        <div className="buyer-company"><dt className="sr-only">Организация</dt><dd>{buyer.name}</dd></div>
        <div><dt>ИНН</dt><dd>{buyer.inn}</dd></div>
        <div><dt>КПП</dt><dd>{buyer.kpp}</dd></div>
        <div className="buyer-address"><dt>Юридический адрес</dt><dd>{buyer.address}</dd></div>
      </dl>
    </section>
  )
}
