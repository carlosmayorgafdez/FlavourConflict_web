<script setup>
import { nextTick, ref } from 'vue'
import BaseButton from '../components/BaseButton.vue'
import DirectionArrows from '../components/DirectionArrows.vue'
import DialogueBox from '../components/DialogueBox.vue'
import { useScenePan } from '../composables/useScenePan'
import { resolveImagePath } from '../utils/resolveImagePath'

const props = defineProps({
  dialogoDe: { type: Function, required: true },
  personajesJson: { type: Array, required: true },
  esNoche: { type: Boolean, default: false },
})

const activeDialogueCharacter = ref(null)
let dialogueTrigger = null
const {
  viewportRef,
  contentRef,
  panStyle,
  dragging,
  hasHorizontalOverflow,
  hasVerticalOverflow,
  canPanLeft,
  canPanRight,
  canPanUp,
  canPanDown,
  movePan,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onFocusIn,
} = useScenePan()
const personajesPorId = new Map(
  props.personajesJson.map((character) => [character.id, character]),
)

const barCharacters = [
  { id: 'Bartender Salado', interactive: true, left: '21%', bottom: '23%', size: '14%' },
  { id: 'Jefe motero salado', interactive: true, left: '81%', bottom: '22%', size: '15%' },
  { id: 'Motero salado 1', left: '29%', bottom: '14%', size: '16%' },
  { id: 'Motero saldo 2', left: '36%', bottom: '11%', size: '15%' },
  { id: 'Motero salado 1', left: '46%', bottom: '19%', size: '16%' },
  { id: 'Motero saldo 2', left: '55.5%', bottom: '16%', size: '15%' },
  { id: 'Motero salado 1', left: '64%', bottom: '15%', size: '16%' },
  { id: 'Motero saldo 2', left: '73%', bottom: '12%', size: '15%' },
  { id: 'Personaje salado genérico 2', left: '15%', bottom: '3%', size: '14%' },
  { id: 'Personaje salado genérico 1', left: '24%', bottom: '3%', size: '14%' },
  { id: 'Personaje salado genérico 2', left: '83%', bottom: '3%', size: '14%' },
  { id: 'Personaje salado genérico 1', left: '92%', bottom: '14%', size: '15%' },
].map((placement) => ({ ...personajesPorId.get(placement.id), ...placement }))

function openDialogue(character, event) {
  dialogueTrigger = event.currentTarget
  activeDialogueCharacter.value = {
    id: character.id,
    name: character.nombre,
    src: `/img/${character.imagen}`,
  }
}

function closeDialogue() {
  activeDialogueCharacter.value = null
  nextTick(() => {
    dialogueTrigger?.focus()
    dialogueTrigger = null
  })
}
</script>

<template>
  <div
    ref="viewportRef"
    class="bar-scene"
    :class="{ 'is-dragging': dragging }"
    role="region"
    tabindex="0"
    aria-label="Escenario del bar. Usa las flechas del teclado, arrastra o desliza para desplazarte."
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @keydown="onKeyDown"
    @focusin="onFocusIn"
  >
    <div ref="contentRef" class="bar-canvas" :style="panStyle">
      <img class="kingdom-image" :src="resolveImagePath('/img/escenarios/BAR.webp', props.esNoche)" alt="Edificio central del reino salado" />
      <template v-for="(character, index) in barCharacters" :key="`${character.id}-${index}`">
        <BaseButton
          v-if="character.interactive"
          type="button"
          class="bar-character bar-character--interactive"
          :aria-label="`Hablar con ${character.nombre}`"
          :title="character.nombre"
          :style="{ left: character.left, bottom: character.bottom, width: character.size }"
          @click.stop="openDialogue(character, $event)"
        >
          <img :src="resolveImagePath(`/img/${character.imagen}`)" alt="" />
        </BaseButton>
        <img
          v-else
          class="bar-character"
          :src="resolveImagePath(`/img/${character.imagen}`)"
          :alt="character.nombre"
          :title="character.nombre"
          :style="{ left: character.left, bottom: character.bottom, width: character.size }"
        />
      </template>
    </div>
    <DirectionArrows
      :has-horizontal-overflow="hasHorizontalOverflow"
      :has-vertical-overflow="hasVerticalOverflow"
      :can-pan-left="canPanLeft"
      :can-pan-right="canPanRight"
      :can-pan-up="canPanUp"
      :can-pan-down="canPanDown"
      @move="movePan"
    />
    <DialogueBox
      v-if="activeDialogueCharacter"
      :character="activeDialogueCharacter"
      :id="activeDialogueCharacter.id"
      :dialogo-de="dialogoDe"
      @close="closeDialogue"
    />
  </div>
</template>

<style scoped>
.bar-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: pan-y;
  cursor: grab;
}

.bar-scene.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.bar-scene:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -8px;
  box-shadow: inset 0 0 0 6px #000;
}

.bar-canvas {
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100vw, 177.7778vh);
  aspect-ratio: 16 / 9;
  transform: translate(
    calc(-50% + var(--scene-pan-x, 0px)),
    calc(-50% + var(--scene-pan-y, 0px))
  );
}

.kingdom-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: fill;
}

.bar-character {
  position: absolute;
  z-index: 1;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  pointer-events: none;
  transform: translateX(-50%);
}

.bar-character--interactive {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
  animation: none;
  filter: none;
}

.bar-character--interactive img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 0 0.35rem #ffd43b) drop-shadow(0 0 0.75rem rgb(255 168 0 / 75%));
  animation: character-glow-pulse 1.8s ease-in-out infinite;
  transition: filter 160ms ease, transform 160ms ease;
}

.bar-character--interactive:hover img,
.bar-character--interactive:focus-visible img {
  filter: drop-shadow(0 0 0.55rem #ff263f) drop-shadow(0 0 1.1rem rgb(255 38 63 / 90%));
  animation: none;
  transform: scale(1.06);
}

.bar-character--interactive:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
  box-shadow: 0 0 0 6px #000;
}

@keyframes character-glow-pulse {
  0%,
  100% {
    filter: drop-shadow(0 0 0.3rem #ffd43b) drop-shadow(0 0 0.65rem rgb(255 168 0 / 65%));
  }

  50% {
    filter: drop-shadow(0 0 0.55rem #ffe66d) drop-shadow(0 0 1rem rgb(255 168 0 / 95%));
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar-character--interactive img {
    animation: none;
  }
}
</style>
