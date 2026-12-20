import rawOrderData from '../../data/order.json'
import rawReadyExample from '../../data/ready-example.json'
import { calculateLineTotalKopecks } from './calculations'
import { parseRawOrder } from './schema'
import { STAGE_METADATA } from './state-machine'
import type {
  ActiveInvoice,
  OrderLine,
  OrderOffer,
  OrderSnapshot,
  ProcessingStage,
  RawOrder,
  RawOrderItem,
  ReadyExample,
} from './types'

const CANONICAL_ORDER: RawOrder = parseRawOrder(rawOrderData)
const READY_EXAMPLE: ReadyExample = rawReadyExample

function resolveOffer(item: RawOrderItem, stage: ProcessingStage): OrderOffer | null {
  if (stage === 'received') return null

  if ((stage === 'ready' || stage === 'paid') && item.id === READY_EXAMPLE.itemId) {
    return {
      name: READY_EXAMPLE.supplierName,
      sku: READY_EXAMPLE.supplierSku,
      unitPriceKopecks: READY_EXAMPLE.unitPriceKopecks,
      shippingEta: READY_EXAMPLE.shippingEta,
    }
  }

  if (item.status !== 'matched' || item.supplierName === null || item.unitPriceKopecks === null) {
    return null
  }

  return {
    name: item.supplierName,
    sku: item.supplierSku,
    unitPriceKopecks: item.unitPriceKopecks,
    shippingEta: item.shippingEta,
  }
}

function resolveInvoice(stage: ProcessingStage, order: RawOrder): ActiveInvoice | null {
  if (stage === 'received') return null

  if (stage === 'matching') {
    return {
      number: order.invoice.number,
      filename: order.invoice.filename,
      isPartial: true,
      note: order.invoice.note,
    }
  }

  return {
    number: READY_EXAMPLE.invoice.number,
    filename: READY_EXAMPLE.invoice.filename,
    isPartial: false,
    note: READY_EXAMPLE.invoice.note,
  }
}

export function buildOrderSnapshot(stage: ProcessingStage): OrderSnapshot {
  const lines: OrderLine[] = CANONICAL_ORDER.items.map((item) => {
    const offer = resolveOffer(item, stage)
    const lineTotalKopecks = offer ? calculateLineTotalKopecks(item.quantity, offer.unitPriceKopecks) : null
    return {
      id: item.id,
      clientName: item.clientName,
      quantity: item.quantity,
      unit: item.unit,
      status: offer ? 'matched' : 'pending',
      offer,
      lineTotalKopecks,
    }
  })

  const matchedLines = lines.filter((line) => line.status === 'matched')
  const pendingLines = lines.filter((line) => line.status === 'pending')
  const totalKopecks = matchedLines.reduce((sum, line) => sum + (line.lineTotalKopecks ?? 0), 0)

  return {
    number: CANONICAL_ORDER.number,
    currency: CANONICAL_ORDER.currency,
    stage,
    stageMeta: STAGE_METADATA[stage],
    payer: CANONICAL_ORDER.payer,
    lines,
    matchedCount: matchedLines.length,
    pendingCount: pendingLines.length,
    totalCount: lines.length,
    pendingNames: pendingLines.map((line) => line.clientName),
    totalKopecks,
    invoice: resolveInvoice(stage, CANONICAL_ORDER),
  }
}
