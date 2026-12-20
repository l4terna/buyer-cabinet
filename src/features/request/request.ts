import data from './request.json'

export const stages = ['received', 'matching', 'ready'] as const
export type Stage = typeof stages[number]
export const defaultStage: Stage = 'matching'

type Offer = {
  name: string
  unitPriceKopecks: number
  shipping: string | null
  availableIn: Exclude<Stage, 'received'>
}

export type Line = {
  id: number
  requested: string
  quantity: number
  unit: string
  offer: Offer | null
}

type Invoice = {
  number: string
  date: string
  file: string
}

const request: {
  number: string
  receivedAt: string
  buyer: typeof data.buyer
  lines: Line[]
  invoices: Partial<Record<Stage, Invoice>>
} = {
  ...data,
  lines: data.lines.map(line => {
    const availableIn = parseStage(line.offer.availableIn)
    if (availableIn !== 'matching' && availableIn !== 'ready') {
      throw new Error(`Invalid offer stage for line ${line.id}`)
    }
    return { ...line, offer: { ...line.offer, availableIn } }
  }),
}

export function parseStage(value: string | null): Stage | undefined {
  return stages.find(stage => stage === value)
}

export function lineTotal(line: Line): number | null {
  return line.offer ? line.quantity * line.offer.unitPriceKopecks : null
}

export function snapshot(stage: Stage) {
  const stageIndex = stages.indexOf(stage)
  const lines = request.lines.map<Line>(line => ({
    ...line,
    offer: line.offer && stages.indexOf(line.offer.availableIn) <= stageIndex ? line.offer : null,
  }))
  const matchedCount = lines.filter(line => line.offer !== null).length
  const totalKopecks = lines.reduce((total, line) => total + (lineTotal(line) ?? 0), 0)
  return { ...request, lines, matchedCount, totalKopecks, invoice: request.invoices[stage] }
}

const wholeRubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

const fractionalRubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
})

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export function money(kopecks: number) {
  return (kopecks % 100 === 0 ? wholeRubles : fractionalRubles).format(kopecks / 100)
}

export function date(value: string) {
  return dateFormat.format(new Date(value)).replace(/\s*г\.$/, '')
}

export type RequestView = ReturnType<typeof snapshot>
