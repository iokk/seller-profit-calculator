import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateProfit } from '../src/utils/calculator.ts'

const sample = { sellingPrice: 100, productCost: 60, platformFeeRate: .1, targetProfitRate: .15 }

test('margin uses selling price and target price inverts that formula', () => {
  const result = calculateProfit(sample)
  assert.equal(result.sellingPriceProfit, 30)
  assert.equal(result.recommendedPrice, 80)
})

test('fees over 100% remain fully charged and prevent break-even pricing', () => {
  const result = calculateProfit({ ...sample, adFeeRate: .8, paymentFeeRate: .2, targetProfitRate: 0 })
  assert.equal(result.canRecommendPrice, false)
  assert.ok(Math.abs(result.sellingPriceProfit + 70) < 1e-8)
  assert.equal(result.breakEvenPrice, 0)
})

test('96% fees with a 4% target are infeasible, but break-even still exists', () => {
  const result = calculateProfit({ ...sample, adFeeRate: .86, targetProfitRate: .04 })
  assert.equal(result.canRecommendPrice, false)
  assert.ok(Math.abs(result.breakEvenPrice - 1500) < 1e-8)
})
