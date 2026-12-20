<script setup>
import { ref } from 'vue'

const buttonRef = ref(null)

function focus() {
  buttonRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <button ref="buttonRef">
    <slot />
  </button>
</template>
