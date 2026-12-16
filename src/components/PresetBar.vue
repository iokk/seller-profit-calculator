<script setup lang="ts">
import { ref } from 'vue'
import { useCalculatorStore } from '../stores/calculator'
import { t } from '../utils/locale'

const store = useCalculatorStore()
const chosen = ref('')
</script>

<template>
  <section class="preset-bar" :aria-label="t('场景模板','Sample presets')">
    <span>{{ t('试用示例费率','Apply sample rates') }}</span>
    <button v-for="preset in store.presets" :key="preset.id" :title="preset.description"
      @click="store.applyPreset(preset); chosen = preset.name">{{ preset.name }}</button>
    <span class="visually-hidden" role="status">{{ chosen }}</span>
  </section>
</template>
