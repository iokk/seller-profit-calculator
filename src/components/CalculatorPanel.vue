<script setup lang="ts">
import ExchangeRateCard from './ExchangeRateCard.vue'
import { useCalculatorStore } from '../stores/calculator'
import { t, costs, fees } from '../utils/locale'

const store = useCalculatorStore()
const amounts = [['sellingPrice', t('当前售价','Selling price')], ...costs] as const
const rates = [['targetProfitRate', t('目标利润率','Target margin')], ...fees] as const
function fromRate(value: number) { return Number((value * 100).toFixed(2)) }
function fromAmount(value: number) { return Number.isFinite(value) ? String(value) : '0' }
function reset() {
  if (window.confirm(t('清除当前试算并重置所有字段？','Clear this estimate and reset all fields?'))) store.reset()
}
</script>

<template>
  <section class="input-card">
    <div class="line">
      <h2>{{ t('单件成本','Price and unit costs') }}</h2>
      <div class="buttons">
        <select v-model="store.input.currency" :aria-label="t('先选币种','Pricing currency')">
          <option value="CNY">{{ t('CNY 人民币','CNY') }}</option>
          <option value="USD">{{ t('USD 美元','USD') }}</option>
          <option value="EUR">{{ t('EUR 欧元','EUR') }}</option>
          <option value="GBP">{{ t('GBP 英镑','GBP') }}</option>
        </select>
        <button class="text-button" @click="reset">{{ t('重置','Reset') }}</button>
      </div>
    </div>
    <div class="form-grid">
      <label v-for="[key, title] in amounts" :key="key" class="field">
        <span>{{ title }}</span>
        <input :value="fromAmount(store.input[key])" type="text" inputmode="decimal" maxlength="11"
          @focus="($event.target as HTMLInputElement).select()"
          @input="store.updateAmount(key, ($event.target as HTMLInputElement).value)"
          @blur="($event.target as HTMLInputElement).value = fromAmount(store.input[key])" />
      </label>
    </div>
    <small>{{ t('请先统一币种，切换币种不会换算金额。单项上限 99,999,999。','Use one currency. Switching currency does not convert amounts. Maximum per field: 99,999,999.') }}</small>
    <h2>{{ t('利润目标与扣费','Margin and fees') }}</h2>
    <div class="form-grid">
      <label v-for="[key, title] in rates" :key="key" class="field">
        <span>{{ title }} %</span>
        <input :value="fromRate(store.input[key])" type="text" inputmode="decimal" maxlength="5"
          @focus="($event.target as HTMLInputElement).select()"
          @input="store.updateRate(key, ($event.target as HTMLInputElement).value)"
          @blur="($event.target as HTMLInputElement).value = String(fromRate(store.input[key]))" />
      </label>
    </div>
    <small>{{ t('目标利润率上限 80%，单项扣费率上限 90%。扣费按售价计算。','Target margin is capped at 80%. Each fee is capped at 90% of the selling price.') }}</small>
    <details>
      <summary>{{ t('费用口径与示例','Cost definitions and examples') }}</summary>
      <p>{{ t('头程从工厂到目的仓，尾程从仓库到买家。仓储、关税、退货和包装按单件分摊。其他比例扣款可包含汇损。','Inbound shipping covers the factory to the warehouse. Last-mile delivery covers the buyer’s address. Allocate storage, duties, returns and packaging per unit. Include exchange losses in other fees.') }}</p>
      <p>{{ t('示例费率不代表当前平台报价。例如售价 ¥100、佣金 8%，平台费为 ¥8。平台佣金示例为独立站 2%–5%、TikTok Shop 2%–8%、Amazon 8%–15%，支付费 2.9%–4.5%。','These examples are not live platform quotes. At $100, an 8% commission costs $8. Sample fees are 2%–5% for online stores, 2%–8% for TikTok Shop and 8%–15% for Amazon. Payment fees range from 2.9% to 4.5% in these examples.') }}</p>
      <p>{{ t('广告费率可试算成熟品 8%–15%、新品 15%–30%。目标利润率可对比走量 10%–20% 与常规 20%–35%。','Try ad rates of 8%–15% for existing products or 15%–30% for launches. Compare a volume margin of 10%–20% with a standard 20%–35% example.') }}</p>
    </details>
    <ExchangeRateCard />
  </section>
</template>
