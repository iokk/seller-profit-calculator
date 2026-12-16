<script setup lang="ts">
import { computed } from 'vue'
import { useCalculatorStore } from '../stores/calculator'
import { formatMoney, formatPercent as percent } from '../utils/format'
import { t, fees } from '../utils/locale'

const store = useCalculatorStore()
const r = computed(() => store.result)
const money = (v: number) => formatMoney(v, store.input.currency)
const shares = computed(() => [
  { label: t('固定成本','Fixed costs'), value: r.value.fixedCost },
  ...fees.map(([,label,key]) => ({ label, value: r.value[key] })),
  { label: t('目标利润','Profit'), value: r.value.profit }
])
</script>

<template>
  <aside id="results" class="sidebar-stack">
    <div class="sheet">
      <div class="line"><h2>{{ t('单件结算单','Unit statement') }}</h2><span>{{ store.input.currency }}</span></div>
      <dl>
        <div><dt>{{ t('当前售价','Selling price') }}</dt><dd>{{ money(r.sellingPrice) }}</dd></div>
        <div><dt>{{ t('固定成本','Fixed costs') }}</dt><dd>{{ money(-r.fixedCost || 0) }}</dd></div>
        <div><dt>{{ t('比例扣款','Fees') }} ({{ percent(r.variableFeeRate) }})</dt><dd>{{ money(-r.sellingPriceVariableFee || 0) }}</dd></div>
        <div class="sum"><dt>{{ t('单件利润','Unit profit') }}</dt><dd :class="{loss:r.sellingPriceProfit < 0}">{{ money(r.sellingPriceProfit) }}</dd></div>
        <div><dt>{{ t('当前利润率','Current margin') }}</dt><dd>{{ r.sellingPrice ? percent(r.sellingPriceProfitRate) : '—' }}</dd></div>
        <div><dt>{{ t('保本售价','Break-even price') }}</dt><dd>{{ r.variableFeeRate < 1 ? money(r.breakEvenPrice) : '—' }}</dd></div>
      </dl>
      <div class="line"><h2>{{ t('按目标利润率定价','Target pricing') }}</h2><span>{{ percent(store.input.targetProfitRate) }}</span></div>
      <dl>
        <div><dt>{{ t('费率与利润率合计','Fees plus target margin') }}</dt><dd>{{ percent(r.pricingRate) }}</dd></div>
        <div><dt>{{ t('目标售价利润','Profit at target price') }}</dt><dd>{{ r.canRecommendPrice ? money(r.profit) : '—' }}</dd></div>
        <div class="sum"><dt>{{ t('建议售价','Target price') }}</dt><dd>{{ r.canRecommendPrice ? money(r.recommendedPrice) : '—' }}</dd></div>
      </dl>
      <p v-if="r.pricingWarning" role="status" :class="{loss:r.pricingRate >= 1}">
        {{ t(r.pricingWarning, r.pricingRate >= 1 ? 'Fees plus target margin must be below 100%.' : 'Enter fixed costs to calculate the target price.') }}
      </p>
      <details v-if="r.canRecommendPrice">
        <summary>{{ t('成本占比与核算明细','Cost shares and calculations') }}</summary>
        <dl>
          <div v-for="item in shares" :key="item.label">
            <dt>{{ item.label }}</dt><dd>{{ percent(item.value / r.recommendedPrice) }}</dd>
          </div>
        </dl>
        <p>{{ t('保本售价','Break-even price') }} = {{ money(r.fixedCost) }} ÷ (1 − {{ percent(r.variableFeeRate) }})</p>
        <p>{{ t('建议售价','Target price') }} = {{ money(r.fixedCost) }} ÷ (1 − {{ percent(r.pricingRate) }})</p>
      </details>
      <a class="primary" href="#quote">{{ t('查看报价清单','Review quote') }}</a>
      <a class="return" href="#inputs">{{ t('修改输入','Edit inputs') }}</a>
    </div>
  </aside>
</template>
