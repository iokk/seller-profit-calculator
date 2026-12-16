<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useScreenshot } from '../composables/useScreenshot'
import { useCalculatorStore } from '../stores/calculator'
import { formatMoney, formatPercent as percent } from '../utils/format'
import { t, costs, fees, locale } from '../utils/locale'

const store = useCalculatorStore()
const r = computed(() => store.result)
const money = (v: number) => formatMoney(v, store.input.currency)
const cardRef = ref<HTMLElement | null>(null)
const status = ref('')
const busy = ref(false)
const { downloadElementAsImage, copyElementAsImage } = useScreenshot()
watch(r, () => { status.value = '' })

async function exportQuote(copy: boolean) {
  if (!cardRef.value || busy.value) return
  busy.value = true
  status.value = t('正在生成图片','Preparing image…')
  try {
    if (copy) await copyElementAsImage(cardRef.value)
    else await downloadElementAsImage(cardRef.value, 'buyer-price-explanation.png')
    status.value = copy ? t('已复制图片','Image copied') : t('已请求下载','Download requested')
  } catch {
    status.value = copy ? t('复制失败，请下载图片。','Could not copy. Download the image instead.') :
      t('下载失败，请检查浏览器权限。','Download failed. Check browser permissions.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section id="quote" class="buyer-section">
    <div class="line">
      <h2>{{ t('报价核对工具','Quote review') }}</h2>
      <div v-if="r.canRecommendPrice" class="buttons">
        <button @click="exportQuote(true)" :disabled="busy">{{ t('复制图片','Copy image') }}</button>
        <button class="primary" @click="exportQuote(false)" :disabled="busy">{{ t('一键截图','Download PNG') }}</button>
      </div>
    </div>
    <p v-if="!r.canRecommendPrice">{{ t('请先填写固定成本，并确保扣费与目标利润率之和低于 100%。','Enter a fixed cost and keep fees plus target margin below 100%.') }}</p>
    <p v-else>{{ t('截图含成本、扣费和利润，分享前请核对。','The image includes your costs, fees and profit. Check before sharing.') }}</p>
    <p role="status">{{ status }}</p>
    <div v-if="r.canRecommendPrice" ref="cardRef" class="buyer-card">
      <div class="line"><h3>{{ t('报价核对清单','Itemized quote') }}</h3><span>{{ new Date().toLocaleDateString(locale) }} / {{ store.input.currency }}</span></div>
      <div class="columns">
        <dl>
          <div v-for="[key, label] in costs" :key="key"><dt>{{ label }}</dt><dd>{{ money(store.input[key]) }}</dd></div>
          <div class="total"><dt>{{ t('固定成本','Fixed costs') }}</dt><dd>{{ money(r.fixedCost) }}</dd></div>
        </dl>
        <dl>
          <div v-for="[key,label,amount] in fees" :key="key"><dt>{{ label }} ({{ percent(store.input[key]) }})</dt><dd>{{ money(r[amount]) }}</dd></div>
          <div><dt>{{ t('扣费合计','Fees at target price') }} ({{ percent(r.variableFeeRate) }})</dt><dd>{{ money(r.totalVariableFee) }}</dd></div>
          <div class="total"><dt>{{ t('目标利润','Target profit') }} ({{ percent(r.profitRate) }})</dt><dd>{{ money(r.profit) }}</dd></div>
        </dl>
      </div>
      <dl>
        <div><dt>{{ t('当前售价利润','Current profit') }}</dt><dd>{{ money(r.sellingPrice) }} − {{ money(r.fixedCost) }} − {{ money(r.sellingPriceVariableFee) }} = {{ money(r.sellingPriceProfit) }}</dd></div>
        <div><dt>{{ t('保本售价','Break-even price') }}</dt><dd>{{ money(r.breakEvenPrice) }}</dd></div>
        <div class="total"><dt>{{ t('建议售价','Target price') }}</dt><dd>{{ money(r.fixedCost) }} ÷ (1 − {{ percent(r.variableFeeRate) }} − {{ percent(store.input.targetProfitRate) }}) = {{ money(r.recommendedPrice) }}</dd></div>
      </dl>
      <small>{{ t('白子跨境 / 仅供估算，实际费用以账单为准。无需登录，数据在本机计算和保存。','Nowdn / Estimate only. Check actual charges on invoices. Calculated and stored locally without sign-in.') }}</small>
    </div>
  </section>
</template>
