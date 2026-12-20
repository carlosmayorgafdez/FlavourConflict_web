<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import BaseButton from './BaseButton.vue'
import { resolveImagePath } from '../utils/resolveImagePath'

const props = defineProps({
  character: { type: Object, required: true },
  id: { type: String, required: true },
  dialogoDe: { type: Function, required: true },
})

const emit = defineEmits(['close'])
const closeButtonRef = ref(null)

function closeOnEscape(event) {
  if (event.key !== 'Escape') {
    return
  }

  event.preventDefault()
  event.stopImmediatePropagation()
  emit('close')
}

onMounted(() => {
  closeButtonRef.value?.focus()
  window.addEventListener('keydown', closeOnEscape)
})

onUnmounted(() => window.removeEventListener('keydown', closeOnEscape))
</script>

<template>
  <section
    class="dialogue-placeholder nes-container is-rounded"
    role="dialog"
    aria-modal="false"
    :aria-label="`Diálogo con ${props.character.name}`"
  >
    <img
      class="dialogue-placeholder__portrait"
      :src="resolveImagePath(props.character.src)"
      :alt="props.character.name"
    />
    <div class="dialogue-placeholder__content">
      <header class="dialogue-placeholder__header">
        <span>{{ props.character.name }}</span>
        <BaseButton
          ref="closeButtonRef"
          type="button"
          class="nes-btn dialogue-placeholder__close"
          aria-label="Cerrar diálogo"
          @click="emit('close')"
        >
          X
        </BaseButton>
      </header>
      <hr class="dialogue-placeholder__divider" />
      <div class="dialogue-placeholder__body">
        <div class="dialogue-placeholder__text">
          <p>{{ props.dialogoDe(props.id) || 'Diálogo no disponible para este personaje.' }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dialogue-placeholder {
  position: absolute;
  right: 1rem;
  bottom: calc(1rem + env(safe-area-inset-bottom));
  left: 1rem;
  z-index: 20;
  display: flex;
  align-items: stretch;
  width: min(42rem, calc(100% - 2rem));
  min-height: 14rem;
  margin-inline: auto;
  padding: 0;
  border: 4px solid #000;
  background: rgb(255 255 255 / 92%);
  box-shadow: 6px 6px 0 #b45b18;
}

.dialogue-placeholder__portrait {
  flex: 0 0 clamp(7rem, 20vw, 12rem);
  width: clamp(7rem, 20vw, 12rem);
  object-fit: contain;
  object-position: bottom;
}

.dialogue-placeholder__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: 0.75rem;
}

.dialogue-placeholder__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 2.5rem;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
}

.dialogue-placeholder__header > span {
  align-self: flex-end;
  margin-bottom: 0.3rem;
  font-size: 0.85rem;
  line-height: 1.3;
}

.dialogue-placeholder__close {
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  color: #000;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
}

.dialogue-placeholder__close::after {
  box-shadow: inset -4px -4px #d97718;
}

.dialogue-placeholder__close:hover {
  color: #fff;
  background-color: #f7931e;
}

.dialogue-placeholder__close:hover::after {
  box-shadow: inset -6px -6px #d97718;
}

.dialogue-placeholder__body {
  display: flex;
  flex: 1;
  min-height: 6rem;
}

.dialogue-placeholder__divider {
  width: 100%;
  margin: 0.15rem 0 0.4rem;
  border: 0;
  border-top: 2px solid #000;
}

.dialogue-placeholder__text {
  flex: 1;
  min-width: 0;
  max-height: 36vh;
  overflow-y: auto;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.6rem;
  line-height: 1.6;
}

.dialogue-placeholder__entry + .dialogue-placeholder__entry {
  margin-top: 0.4rem;
  padding-top: 0.35rem;
  border-top: 1px solid rgb(0 0 0 / 25%);
}

.dialogue-placeholder__entry h3 {
  margin: 0 0 0.25rem;
  font-size: 0.65rem;
  line-height: 1.4;
}

.dialogue-placeholder__text p {
  margin: 0 0 0.3em;
}

.dialogue-placeholder__text p:last-child {
  margin-bottom: 0;
}
</style>
