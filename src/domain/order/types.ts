export const PROCESSING_STAGES = ['received', 'matching', 'ready', 'paid'] as const
export type ProcessingStage = (typeof PROCESSING_STAGES)[number]

export type PaymentState = 'not_issued' | 'unpaid_partial' | 'unpaid_final' | 'paid'

export type BuyerActionTone = 'none' | 'optional' | 'required'

export type LineFilter = 'all' | 'matched' | 'pending'

export type RawOrderPayer = {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export type RawOrderInvoice = {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export type RawOrderItem = {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: 'matched' | 'pending'
}

export type RawOrder = {
  number: string
  paymentStatus: 'unpaid' | 'paid'
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  payer: RawOrderPayer
  invoice: RawOrderInvoice
  items: RawOrderItem[]
  processingNote: string
}

export type ReadyExample = {
  itemId: number
  supplierName: string
  supplierSku: string
  unitPriceKopecks: number
  shippingEta: string
  invoice: {
    number: string
    filename: string
    note: string
  }
}

export type OrderOffer = {
  name: string
  sku: string | null
  unitPriceKopecks: number
  shippingEta: string | null
}

export type OrderLine = {
  id: number
  clientName: string
  quantity: number
  unit: string
  status: 'matched' | 'pending'
  offer: OrderOffer | null
  lineTotalKopecks: number | null
}

export type ActiveInvoice = {
  number: string
  filename: string
  isPartial: boolean
  note: string
}

export type StageMetadata = {
  id: ProcessingStage
  shortLabel: string
  label: string
  badgeLabel: string
  summaryTitle: string
  currentStateText: string
  nextStepText: string
  buyerActionLabel: string
  buyerActionTone: BuyerActionTone
  paymentState: PaymentState
  paymentLabel: string
}

export type OrderSnapshot = {
  number: string
  currency: 'RUB'
  stage: ProcessingStage
  stageMeta: StageMetadata
  payer: RawOrderPayer
  lines: OrderLine[]
  matchedCount: number
  pendingCount: number
  totalCount: number
  pendingNames: string[]
  totalKopecks: number
  invoice: ActiveInvoice | null
}
