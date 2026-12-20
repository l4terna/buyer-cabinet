import type { RawOrder, RawOrderItem } from './types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function assertNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Invalid order field "${field}": expected non-empty string`)
  }
  return value
}

function assertNullableString(value: unknown, field: string): string | null {
  if (value === null) return null
  if (typeof value !== 'string') {
    throw new Error(`Invalid order field "${field}": expected string or null`)
  }
  return value
}

function assertNonNegativeInt(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new Error(`Invalid order field "${field}": expected non-negative integer`)
  }
  return value
}

function assertNullableInt(value: unknown, field: string): number | null {
  if (value === null) return null
  return assertNonNegativeInt(value, field)
}

function parseItem(raw: unknown, index: number): RawOrderItem {
  if (!isRecord(raw)) {
    throw new Error(`Invalid item at index ${index}`)
  }

  const status = raw.status
  if (status !== 'matched' && status !== 'pending') {
    throw new Error(`Invalid item[${index}].status`)
  }

  const quantity = assertNonNegativeInt(raw.quantity, `items[${index}].quantity`)
  if (quantity <= 0) {
    throw new Error(`Invalid items[${index}].quantity: must be > 0`)
  }

  const unitPriceKopecks = assertNullableInt(
    raw.unitPriceKopecks,
    `items[${index}].unitPriceKopecks`,
  )
  const lineTotalKopecks = assertNullableInt(
    raw.lineTotalKopecks,
    `items[${index}].lineTotalKopecks`,
  )

  if (status === 'matched') {
    if (unitPriceKopecks === null || lineTotalKopecks === null) {
      throw new Error(`Matched item[${index}] must include unitPriceKopecks and lineTotalKopecks`)
    }
    if (quantity * unitPriceKopecks !== lineTotalKopecks) {
      throw new Error(`Matched item[${index}] line total mismatch`)
    }
  }

  return {
    id: assertNonNegativeInt(raw.id, `items[${index}].id`),
    clientName: assertNonEmptyString(raw.clientName, `items[${index}].clientName`),
    supplierName: assertNullableString(raw.supplierName, `items[${index}].supplierName`),
    supplierSku: assertNullableString(raw.supplierSku, `items[${index}].supplierSku`),
    quantity,
    unit: assertNonEmptyString(raw.unit, `items[${index}].unit`),
    unitPriceKopecks,
    lineTotalKopecks,
    shippingEta: assertNullableString(raw.shippingEta, `items[${index}].shippingEta`),
    status,
  }
}

export function parseRawOrder(raw: unknown): RawOrder {
  if (!isRecord(raw)) {
    throw new Error('Order payload must be an object')
  }
  if (!isRecord(raw.payer)) {
    throw new Error('Order payer must be an object')
  }
  if (!isRecord(raw.invoice)) {
    throw new Error('Order invoice must be an object')
  }
  if (!Array.isArray(raw.items)) {
    throw new Error('Order items must be an array')
  }

  const paymentStatus = raw.paymentStatus
  if (paymentStatus !== 'unpaid' && paymentStatus !== 'paid') {
    throw new Error('Invalid paymentStatus')
  }

  const currency = raw.currency
  if (currency !== 'RUB') {
    throw new Error('Unsupported currency')
  }

  const items = raw.items.map(parseItem)
  const processedCount = assertNonNegativeInt(raw.processedCount, 'processedCount')
  const totalCount = assertNonNegativeInt(raw.totalCount, 'totalCount')
  const totalKopecks = assertNonNegativeInt(raw.totalKopecks, 'totalKopecks')

  const computedMatched = items.filter((item) => item.status === 'matched').length
  const computedTotal = items.reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0)

  if (items.length !== totalCount) {
    throw new Error(`totalCount (${totalCount}) does not match items.length (${items.length})`)
  }
  if (computedMatched !== processedCount) {
    throw new Error(`processedCount (${processedCount}) does not match matched items (${computedMatched})`)
  }
  if (computedTotal !== totalKopecks) {
    throw new Error(`totalKopecks (${totalKopecks}) does not match item sum (${computedTotal})`)
  }

  return {
    number: assertNonEmptyString(raw.number, 'number'),
    paymentStatus,
    processedCount,
    totalCount,
    currency,
    totalKopecks,
    payer: {
      name: assertNonEmptyString(raw.payer.name, 'payer.name'),
      inn: assertNonEmptyString(raw.payer.inn, 'payer.inn'),
      kpp: assertNonEmptyString(raw.payer.kpp, 'payer.kpp'),
      address: assertNonEmptyString(raw.payer.address, 'payer.address'),
      email: assertNonEmptyString(raw.payer.email, 'payer.email'),
      isFictional: Boolean(raw.payer.isFictional),
      note: assertNonEmptyString(raw.payer.note, 'payer.note'),
    },
    invoice: {
      number: assertNonEmptyString(raw.invoice.number, 'invoice.number'),
      filename: assertNonEmptyString(raw.invoice.filename, 'invoice.filename'),
      url: assertNonEmptyString(raw.invoice.url, 'invoice.url'),
      isTraining: Boolean(raw.invoice.isTraining),
      note: assertNonEmptyString(raw.invoice.note, 'invoice.note'),
    },
    items,
    processingNote: assertNonEmptyString(raw.processingNote, 'processingNote'),
  }
}
