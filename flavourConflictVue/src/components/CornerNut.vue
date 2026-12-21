<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import BaseButton from './BaseButton.vue'

const emit = defineEmits(['restart', 'finish'])
const isOpen = ref(false)
const triggerRef = ref(null)
const closeButtonRef = ref(null)

function restartGame() {
  isOpen.value = false
  emit('restart')
}

function finishGame() {
  isOpen.value = false
  emit('finish')
}

function closeOnEscape(event) {
  if (!isOpen.value || event.key !== 'Escape') {
    return
  }

  event.preventDefault()
  event.stopImmediatePropagation()
  isOpen.value = false
}

watch(isOpen, async (open) => {
  await nextTick()
  if (open) {
    closeButtonRef.value?.focus()
  } else {
    triggerRef.value?.focus()
  }
})

onMounted(() => window.addEventListener('keydown', closeOnEscape))
onUnmounted(() => window.removeEventListener('keydown', closeOnEscape))
</script>

<template>
  <div class="game-menu">
    <Transition name="game-menu-card">
      <section v-if="isOpen" id="game-menu-card" class="nes-container is-rounded game-menu__card" aria-label="Opciones de partida">
        <BaseButton
          ref="closeButtonRef"
          class="nes-btn game-menu__close"
          type="button"
          aria-label="Cerrar opciones de partida"
          @click="isOpen = false"
        >
          X
        </BaseButton>
        <BaseButton
          class="nes-btn game-menu__action"
          type="button"
          aria-label="Reiniciar la partida"
          @click="restartGame"
        >
          Reiniciar partida
        </BaseButton>
        <BaseButton
          class="nes-btn is-error game-menu__action"
          type="button"
          aria-label="Finalizar la partida"
          @click="finishGame"
        >
          Finalizar partida
        </BaseButton>
      </section>
    </Transition>
    <BaseButton
      ref="triggerRef"
      class="corner-nut"
      type="button"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? 'game-menu-card' : undefined"
      :aria-label="isOpen ? 'Cerrar opciones de partida' : 'Abrir opciones de partida'"
      @click.stop="isOpen = !isOpen"
    >
      <img src="/img/img/tuerca.webp" alt="" />
    </BaseButton>
  </div>
</template>

<style scoped>
.game-menu {
  position: fixed;
  right: calc(1rem + env(safe-area-inset-right));
  bottom: calc(1rem + env(safe-area-inset-bottom));
  z-index: 2;
  display: grid;
  justify-items: end;
  gap: 0.75rem;
}

.game-menu__card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: min(18rem, calc(100vw - 3rem));
  box-sizing: border-box;
  padding: 3.25rem 1rem 1rem;
  background-color: #fff;
}

.game-menu__close {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  width: 2rem;
  height: 2rem;
  padding: 0;
  font-family: 'Press Start 2P', monospace;
}

.game-menu__action {
  width: 100%;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.6rem;
  line-height: 1.8;
}

.game-menu-card-enter-active,
.game-menu-card-leave-active {
  transition: opacity 160ms ease, transform 160ms ease;
}

.game-menu-card-enter-from,
.game-menu-card-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

.corner-nut {
  --pixel-circle-shape: polygon(
    35% 0, 65% 0, 65% 5%, 80% 5%, 80% 12%, 88% 12%, 88% 20%, 95% 20%,
    95% 35%, 100% 35%, 100% 65%, 95% 65%, 95% 80%, 88% 80%, 88% 88%,
    80% 88%, 80% 95%, 65% 95%, 65% 100%, 35% 100%, 35% 95%, 20% 95%,
    20% 88%, 12% 88%, 12% 80%, 5% 80%, 5% 65%, 0 65%, 0 35%, 5% 35%,
    5% 20%, 12% 20%, 12% 12%, 20% 12%, 20% 5%, 35% 5%
  );
  position: relative;
  display: grid;
  place-items: center;
  width: 3.75rem;
  height: 3.75rem;
  padding: 0.3rem;
  border: 0;
  background: #f7931e;
  clip-path: var(--pixel-circle-shape);
  cursor: pointer;
}

.corner-nut::before {
  position: absolute;
  inset: 4px;
  content: '';
  background: #fff;
  clip-path: var(--pixel-circle-shape);
  pointer-events: none;
}

.corner-nut img {
  position: relative;
  z-index: 1;
  display: block;
  width: 72%;
  height: 72%;
  object-fit: contain;
  image-rendering: pixelated;
}

.corner-nut:focus-visible {
  filter: drop-shadow(0 0 0.2rem #000) drop-shadow(0 0 0.35rem #fff);
}
</style>
