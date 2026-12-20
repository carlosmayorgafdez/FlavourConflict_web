<script setup>
defineProps({
  hasHorizontalOverflow: { type: Boolean, default: false },
  hasVerticalOverflow: { type: Boolean, default: false },
  canPanLeft: { type: Boolean, default: false },
  canPanRight: { type: Boolean, default: false },
  canPanUp: { type: Boolean, default: false },
  canPanDown: { type: Boolean, default: false },
})

const emit = defineEmits(['move'])
const arrowShape =
  'M9 0H11V2H12V4H13V6H14V8H15V10H16V12H17V14H18V16H19V18H20V20H0V18H1V16H2V14H3V12H4V10H5V8H6V6H7V4H8V2H9Z'
</script>

<template>
  <div
    v-if="hasHorizontalOverflow"
    class="direction-indicators"
    role="group"
    aria-label="Controles para desplazarse por el escenario"
  >
    <button
      v-if="hasVerticalOverflow"
      type="button"
      class="direction-control direction-control--top"
      aria-label="Desplazar el escenario hacia arriba"
      :disabled="!canPanUp"
      @click="emit('move', 'up')"
    >
      <svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
        <path :d="arrowShape" fill="#b45b18" transform="translate(1.5 1.5)" />
        <path
          :d="arrowShape"
          fill="#f7931e"
          stroke="#000"
          stroke-linejoin="miter"
          stroke-width=".8"
        />
      </svg>
    </button>
    <button
      type="button"
      class="direction-control direction-control--right"
      aria-label="Desplazar el escenario hacia la derecha"
      :disabled="!canPanRight"
      @click="emit('move', 'right')"
    >
      <svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
        <path :d="arrowShape" fill="#b45b18" transform="translate(1.5 1.5)" />
        <path
          :d="arrowShape"
          fill="#f7931e"
          stroke="#000"
          stroke-linejoin="miter"
          stroke-width=".8"
        />
      </svg>
    </button>
    <button
      v-if="hasVerticalOverflow"
      type="button"
      class="direction-control direction-control--bottom"
      aria-label="Desplazar el escenario hacia abajo"
      :disabled="!canPanDown"
      @click="emit('move', 'down')"
    >
      <svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
        <path :d="arrowShape" fill="#b45b18" transform="translate(1.5 1.5)" />
        <path
          :d="arrowShape"
          fill="#f7931e"
          stroke="#000"
          stroke-linejoin="miter"
          stroke-width=".8"
        />
      </svg>
    </button>
    <button
      type="button"
      class="direction-control direction-control--left"
      aria-label="Desplazar el escenario hacia la izquierda"
      :disabled="!canPanLeft"
      @click="emit('move', 'left')"
    >
      <svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
        <path :d="arrowShape" fill="#b45b18" transform="translate(1.5 1.5)" />
        <path
          :d="arrowShape"
          fill="#f7931e"
          stroke="#000"
          stroke-linejoin="miter"
          stroke-width=".8"
        />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.direction-indicators {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}

.direction-control {
  position: absolute;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  opacity: 0.72;
  pointer-events: auto;
  touch-action: manipulation;
}

.direction-control:hover:not(:disabled) {
  opacity: 1;
}

.direction-control:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
  box-shadow: 0 0 0 6px #000;
}

.direction-control:disabled {
  cursor: not-allowed;
  opacity: 0.25;
}

.direction-control svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.direction-control--top {
  top: calc(1rem + env(safe-area-inset-top));
  left: 50%;
  transform: translateX(-50%);
}

.direction-control--right {
  top: 50%;
  right: calc(1rem + env(safe-area-inset-right));
  transform: translateY(-50%) rotate(90deg);
}

.direction-control--bottom {
  bottom: calc(1rem + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%) rotate(180deg);
}

.direction-control--left {
  top: 50%;
  left: calc(1rem + env(safe-area-inset-left));
  transform: translateY(-50%) rotate(-90deg);
}
</style>
