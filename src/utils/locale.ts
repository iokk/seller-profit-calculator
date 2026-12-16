export const english = document.documentElement.lang === 'en'
export const locale = english ? 'en-US' : 'zh-CN'
export const t = (zh: string, en: string) => english ? en : zh

export const costs = [
  ['productCost', t('产品成本','Product cost')],
  ['firstMileCost', t('头程费用','Inbound shipping')],
  ['lastMileCost', t('尾程费用','Last-mile delivery')],
  ['storageCost', t('仓储费','Storage')],
  ['taxCost', t('税费','Taxes and duties')],
  ['returnLossCost', t('退货损耗','Returns and losses')],
  ['otherCost', t('其他固定扣款','Other fixed costs')]
] as const

export const fees = [
  ['platformFeeRate', t('平台佣金','Marketplace fee'), 'platformFee'],
  ['paymentFeeRate', t('支付手续费','Payment fee'), 'paymentFee'],
  ['adFeeRate', t('广告费率','Advertising'), 'adFee'],
  ['activityFeeRate', t('活动扣点','Promotions'), 'activityFee'],
  ['affiliateFeeRate', t('达人佣金','Affiliate fee'), 'affiliateFee'],
  ['otherFeeRate', t('其他比例扣款','Other fees'), 'otherVariableFee']
] as const
