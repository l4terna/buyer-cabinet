import order from './order.json'
import example from './ready-example.json'

export const stages = ['received', 'matching', 'ready'] as const
export type Stage = (typeof stages)[number]
export const defaultStage: Stage = 'matching'

type Item = (typeof order.items)[number]

type Offer = {
  name: string
  unitPriceKopecks: number
  shipping: string | null
}

export type Line = {
  id: number
  requested: string
  quantity: number
  unit: string
  offer: Offer | null
}

export function parseStage(value: string | null): Stage | undefined {
  return stages.find((stage) => stage === value)
}

function offerAt(item: Item, stage: Stage): Offer | null {
  if (stage === 'received') return null
  const source = stage === 'ready' && item.id === example.itemId ? example : item
  if (source.supplierName === null || source.unitPriceKopecks === null) return null
  return {
    name: source.supplierName,
    unitPriceKopecks: source.unitPriceKopecks,
    shipping: source.shippingEta,
  }
}

export function lineTotal(line: Line): number | null {
  return line.offer ? line.quantity * line.offer.unitPriceKopecks : null
}

const invoices = {
  received: null,
  matching: order.invoice,
  ready: example.invoice,
}

export function snapshot(stage: Stage) {
  const lines = order.items.map<Line>((item) => ({
    id: item.id,
    requested: item.clientName,
    quantity: item.quantity,
    unit: item.unit,
    offer: offerAt(item, stage),
  }))
  return {
    number: order.number,
    buyer: order.payer,
    lines,
    matchedCount: lines.filter((line) => line.offer).length,
    totalKopecks: lines.reduce((total, line) => total + (lineTotal(line) ?? 0), 0),
    invoice: invoices[stage],
    paymentStatus: order.paymentStatus,
  }
}

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: order.currency,
  minimumFractionDigits: 0,
})

export function money(kopecks: number) {
  return rubles.format(kopecks / 100)
}

export type RequestView = ReturnType<typeof snapshot>
