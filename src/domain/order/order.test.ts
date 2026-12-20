import { describe, expect, it } from 'vitest'
import rawOrder from '../../data/order.json'
import {
  buildOrderSnapshot,
  calculateLineTotalKopecks,
  filterOrderLines,
  formatEtaParts,
  formatRubles,
  getStepVisualState,
  parseRawOrder,
  parseStage,
  pluralizePositions,
} from './index'

describe('order schema validation', () => {
  it('validates canonical order.json and verifies kopeck sums', () => {
    const parsed = parseRawOrder(rawOrder)
    expect(parsed.number).toBe('853933')
    expect(parsed.totalCount).toBe(10)
    expect(parsed.processedCount).toBe(9)
    expect(parsed.totalKopecks).toBe(13_178_600)
  })

  it('rejects inconsistent totals', () => {
    expect(() =>
      parseRawOrder({
        ...rawOrder,
        totalKopecks: rawOrder.totalKopecks + 100,
      }),
    ).toThrow(/totalKopecks/)
  })
})

describe('order snapshots across lifecycle stages', () => {
  it('received stage has no matched offers and no invoice', () => {
    const snap = buildOrderSnapshot('received')
    expect(snap.matchedCount).toBe(0)
    expect(snap.pendingCount).toBe(10)
    expect(snap.totalKopecks).toBe(0)
    expect(snap.invoice).toBeNull()
    expect(snap.stageMeta.paymentState).toBe('not_issued')
  })

  it('matching stage reproduces exact assignment numbers (9/10, 131 786 ₽, DEMO-853933)', () => {
    const snap = buildOrderSnapshot('matching')
    expect(snap.matchedCount).toBe(9)
    expect(snap.pendingCount).toBe(1)
    expect(snap.totalKopecks).toBe(13_178_600)
    expect(snap.pendingNames).toEqual(['Тройник DN160/110 45°'])
    expect(snap.invoice?.filename).toBe('invoice-demo.pdf')
    expect(snap.invoice?.number).toBe('DEMO-853933')
    expect(snap.invoice?.isPartial).toBe(true)
    expect(snap.stageMeta.paymentState).toBe('unpaid_partial')
    expect(snap.lines[0]?.offer?.sku).toBe('DEMO-001')
    expect(snap.lines[9]?.offer).toBeNull()
    expect(snap.lines[9]?.lineTotalKopecks).toBeNull()
  })

  it('ready stage quotes item #10 and reaches 137 586 ₽ unpaid final invoice', () => {
    const snap = buildOrderSnapshot('ready')
    expect(snap.matchedCount).toBe(10)
    expect(snap.pendingCount).toBe(0)
    expect(snap.totalKopecks).toBe(13_758_600)
    expect(snap.invoice?.filename).toBe('invoice-ready.pdf')
    expect(snap.invoice?.isPartial).toBe(false)
    expect(snap.stageMeta.paymentState).toBe('unpaid_final')
    expect(snap.stageMeta.buyerActionTone).toBe('required')
  })

  it('paid stage preserves all 10 items and separates paid billing state', () => {
    const snap = buildOrderSnapshot('paid')
    expect(snap.matchedCount).toBe(10)
    expect(snap.totalKopecks).toBe(13_758_600)
    expect(snap.stageMeta.paymentState).toBe('paid')
    expect(snap.stageMeta.buyerActionTone).toBe('none')
  })
})

describe('calculations, filtering and formatting', () => {
  it('computes integer kopecks without float drift', () => {
    expect(calculateLineTotalKopecks(8, 203_800)).toBe(1_630_400)
    expect(calculateLineTotalKopecks(4, null)).toBeNull()
  })

  it('formats rubles cleanly for whole and fractional amounts', () => {
    expect(formatRubles(13_178_600)).toMatch(/131\s786\s₽/)
    expect(formatRubles(12_345)).toMatch(/123,45\s₽/)
  })

  it('filters by client name, supplier name, SKU, and ё/е normalization', () => {
    const snap = buildOrderSnapshot('matching')
    expect(filterOrderLines(snap.lines, 'all', 'Sinikon').visible).toHaveLength(1)
    expect(filterOrderLines(snap.lines, 'all', 'DEMO-008').visible).toHaveLength(1)
    expect(filterOrderLines(snap.lines, 'pending', '').visible).toHaveLength(1)
    expect(filterOrderLines(snap.lines, 'matched', 'тройник').visible).toHaveLength(1)
    expect(filterOrderLines(snap.lines, 'all', 'тройник').counts).toEqual({
      all: 2,
      matched: 1,
      pending: 1,
    })
  })

  it('formats shipping ETA and Russian plurals accurately', () => {
    expect(formatEtaParts('2-3 рабочих дня после оплаты')).toEqual({
      primary: '2–3 раб. дня',
      secondary: 'после оплаты',
    })
    expect(pluralizePositions(1)).toBe('1 позиция')
    expect(pluralizePositions(2)).toBe('2 позиции')
    expect(pluralizePositions(5)).toBe('5 позиций')
    expect(pluralizePositions(11)).toBe('11 позиций')
    expect(pluralizePositions(21)).toBe('21 позиция')
  })

  it('validates stage parsing and step state transitions', () => {
    expect(parseStage('matching')).toBe('matching')
    expect(parseStage('unknown')).toBeUndefined()
    expect(getStepVisualState('received', 'matching')).toBe('complete')
    expect(getStepVisualState('matching', 'matching')).toBe('current')
    expect(getStepVisualState('ready', 'matching')).toBe('upcoming')
  })
})
