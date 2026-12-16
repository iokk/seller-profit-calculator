<script setup lang="ts">
import BuyerShareCard from './components/BuyerShareCard.vue'
import CalculatorPanel from './components/CalculatorPanel.vue'
import PresetBar from './components/PresetBar.vue'
import ResultPanel from './components/ResultPanel.vue'
</script>

<template>
  <PresetBar />
  <section class="workspace-grid">
    <div class="input-stack" id="inputs">
      <CalculatorPanel />
    </div>
    <ResultPanel />
  </section>
  <BuyerShareCard />
</template>
