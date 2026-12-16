<script setup lang="ts">
import { t, locale } from '../utils/locale'
import { computed, ref, watch } from 'vue'
import { useCalculatorStore } from '../stores/calculator'
import type { Currency } from '../types/calculator'
import { formatMoney } from '../utils/format'

const store = useCalculatorStore()
const referenceCurrency = ref<Currency>('USD')
const rate = ref<number | null>(null)
const customRate = ref('')
const rateDate = ref('')
const isLoading = ref(false)
let controller: AbortController | undefined

const currencyOptions: { value: Currency; label: string }[] = [
  { value: 'CNY', label: 'CNY' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'GBP', label: 'GBP' }
]

const quoteCurrency = computed(() => store.input.currency)
const activeRate = computed(() => {
  const fallback = Number(customRate.value)
  return Number.isFinite(fallback) && fallback > 0 ? fallback : rate.value
})
const convertedPrice = computed(() =>
  activeRate.value ? store.result.recommendedPrice / activeRate.value : null
)
const rateLabel = computed(() => `1 ${referenceCurrency.value} = ? ${quoteCurrency.value}`)
const convertedLabel = computed(() => `${t('建议售价折算为', 'Target price in')} ${referenceCurrency.value}`)

watch(
  quoteCurrency,
  (currency) => {
    if (referenceCurrency.value === currency) {
      referenceCurrency.value = currency === 'USD' ? 'CNY' : 'USD'
    }
  },
  { immediate: true }
)

watch(
  [quoteCurrency, referenceCurrency],
  () => {
    customRate.value = ''
    controller?.abort()
    isLoading.value = false
    rate.value = null
    rateDate.value = ''
  },
  { immediate: true }
)

watch(
  () => store.resetToken,
  () => {
    customRate.value = ''
  }
)

async function fetchRate() {
  if (referenceCurrency.value === quoteCurrency.value) return

  const request = new AbortController()
  controller = request
  rateDate.value = ''
  isLoading.value = true
  rate.value = null

  try {
    const response = await fetch(
      `https://api.frankfurter.dev/v2/rate/${referenceCurrency.value}/${quoteCurrency.value}`,
      { signal: request.signal, referrerPolicy: 'no-referrer' }
    )

    if (!response.ok) throw new Error('rate unavailable')

    const data = (await response.json()) as { date?: string; rate?: number }
    if (request.signal.aborted) return
    if (!Number.isFinite(data.rate) || Number(data.rate) <= 0) throw new Error('rate unavailable')

    rate.value = Number(data.rate)
    rateDate.value = data.date || ''
  } catch {
    if (!request.signal.aborted) rateDate.value = t('获取失败，请手动输入','Rate unavailable. Enter a manual rate.')
  } finally {
    if (!request.signal.aborted) isLoading.value = false
  }
}

function updateCustomRate(value: string) {
  const normalized = value.replace(/[^\d.]/g, '')
  const [integer = '', decimal = ''] = normalized.split('.')
  const nextValue = `${integer.slice(0, 3)}${normalized.includes('.') ? `.${decimal.slice(0, 5)}` : ''}`
  const nextRate = Number(nextValue)

  customRate.value = Number.isFinite(nextRate) && nextRate > 999.99999 ? '999.99999' : nextValue
}

function formatRate(value: number) {
  return value.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 5
  })
}
</script>

<template>
  <section class="exchange-card">
    <div class="line">
      <h2>{{ t('汇率参考','Currency conversion') }}</h2>
      <button type="button" :disabled="isLoading" @click="fetchRate">
        {{ isLoading ? t('正在更新','Updating…') : t('获取参考汇率','Fetch rate') }}
      </button>
    </div>
    <div class="pair">
      <label class="field">
        <span>{{ t('参考币种','Convert to') }}</span>
        <select v-model="referenceCurrency">
          <option v-for="option in currencyOptions" :key="option.value"
            :value="option.value" :disabled="option.value === quoteCurrency">{{ option.label }}</option>
        </select>
      </label>
      <label class="field">
        <span>{{ t('自定义汇率','Manual rate') }}</span>
        <input :value="customRate" type="text" inputmode="decimal" maxlength="9" :placeholder="rateLabel"
          @input="updateCustomRate(($event.target as HTMLInputElement).value)" />
      </label>
    </div>
    <p role="status">{{ activeRate ? '1 ' + referenceCurrency + ' = ' + formatRate(activeRate) + ' ' + quoteCurrency : rateLabel }}
      {{ Number(customRate) > 0 ? t('手动','Manual') : rateDate }}</p>
    <div class="line">{{ convertedLabel }} <strong>{{ convertedPrice ? formatMoney(convertedPrice, referenceCurrency) : '—' }}</strong></div>
    <small>{{ t('可手填汇率，最高 999.99999，最多 5 位小数。点击获取时向 Frankfurter 发送币种对。汇率仅供参考，实际费用以账单为准。','Enter up to 999.99999 with five decimal places. Fetching a rate sends the currency pair to Frankfurter. Settlement rates and fees may differ.') }}</small>
  </section>
</template>
