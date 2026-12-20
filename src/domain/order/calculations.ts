import type { LineFilter, OrderLine } from './types'

const rubleFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function calculateLineTotalKopecks(
  quantity: number,
  unitPriceKopecks: number | null,
): number | null {
  if (unitPriceKopecks === null) return null
  return quantity * unitPriceKopecks
}

export function formatRubles(kopecks: number): string {
  const hasKopecks = kopecks % 100 !== 0
  if (!hasKopecks) {
    return rubleFormatter.format(kopecks / 100)
  }
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(kopecks / 100)
}

export function pluralizePositions(count: number): string {
  const mod100 = Math.abs(count) % 100
  const mod10 = mod100 % 10
  if (mod100 >= 11 && mod100 <= 19) return `${count} позиций`
  if (mod10 === 1) return `${count} позиция`
  if (mod10 >= 2 && mod10 <= 4) return `${count} позиции`
  return `${count} позиций`
}

export function formatEtaParts(eta: string): { primary: string; secondary: string | null } {
  const normalized = eta.replace('-', '–')
  const suffix = ' после оплаты'
  if (normalized.endsWith(suffix)) {
    const primary = normalized.slice(0, -suffix.length).replace('рабочих', 'раб.')
    return { primary, secondary: 'после оплаты' }
  }
  return { primary: normalized.replace('рабочих', 'раб.'), secondary: null }
}

export function normalizeSearchText(value: string): string {
  return value.trim().toLowerCase().replaceAll('ё', 'е')
}

export function filterOrderLines(
  lines: readonly OrderLine[],
  filter: LineFilter,
  query: string,
): {
  visible: OrderLine[]
  counts: Record<LineFilter, number>
} {
  const term = normalizeSearchText(query)
  const matchingQuery =
    term.length === 0
      ? [...lines]
      : lines.filter((line) => {
          const haystacks = [
            line.clientName,
            line.offer?.name ?? '',
            line.offer?.sku ?? '',
            String(line.id),
          ]
          return haystacks.some((field) => normalizeSearchText(field).includes(term))
        })

  const matched = matchingQuery.filter((line) => line.status === 'matched')
  const pending = matchingQuery.filter((line) => line.status === 'pending')

  const counts: Record<LineFilter, number> = {
    all: matchingQuery.length,
    matched: matched.length,
    pending: pending.length,
  }

  const visible = filter === 'all' ? matchingQuery : filter === 'matched' ? matched : pending

  return { visible, counts }
}
