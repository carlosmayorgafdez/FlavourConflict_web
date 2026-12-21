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

const templeCharacters = [
  { id: 'Monja dulce 2', left: '9.5%', bottom: '4%', size: '10%' },
  { id: 'Personaje dulce genérico 1', left: '15.5%', bottom: '4%', size: '9%' },
  { id: 'Monje dulce 1', left: '20.5%', bottom: '4%', size: '10%' },
  { id: 'Personaje dulce genérico 2', left: '30%', bottom: '4%', size: '8%' },
  { id: 'Papa dulce', interactive: true, left: '50%', bottom: '20%', size: '12%' },
  { id: 'Monje dulce 1', left: '36%', bottom: '13%', size: '9%' },
  { id: 'Monja dulce 2', left: '62%', bottom: '14%', size: '10%' },
  { id: 'Personaje dulce genérico 1', left: '70%', bottom: '4%', size: '9%' },
  { id: 'Personaje dulce genérico 2', left: '73%', bottom: '4%', size: '8%' },
  { id: 'Monja dulce 2', left: '77%', bottom: '4%', size: '10%' },
  { id: 'Templario dulce', interactive: true, left: '93%', bottom: '4%', size: '15%' },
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
    class="temple-scene"
    :class="{ 'is-dragging': dragging }"
    role="region"
    tabindex="0"
    aria-label="Escenario del templo. Usa las flechas del teclado, arrastra o desliza para desplazarte."
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @keydown="onKeyDown"
    @focusin="onFocusIn"
  >
    <div ref="contentRef" class="temple-canvas" :style="panStyle">
      <img class="kingdom-image" :src="resolveImagePath('/img/escenarios/TEMPLO.webp', props.esNoche)" alt="Templo del reino dulce" />
      <template v-for="(character, index) in templeCharacters" :key="`${character.id}-${index}`">
        <BaseButton
          v-if="character.interactive"
          type="button"
          class="temple-character temple-character--interactive"
          :aria-label="`Hablar con ${character.nombre}`"
          :title="character.nombre"
          :style="{ left: character.left, bottom: character.bottom, width: character.size }"
          @click.stop="openDialogue(character, $event)"
        >
          <img :src="resolveImagePath(`/img/${character.imagen}`)" alt="" />
        </BaseButton>
        <img
          v-else
          class="temple-character"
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
.temple-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: pan-y;
  cursor: grab;
}

.temple-scene.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.temple-scene:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -8px;
  box-shadow: inset 0 0 0 6px #000;
}

.temple-canvas {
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

.temple-character {
  position: absolute;
  z-index: 1;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  pointer-events: none;
  transform: translateX(-50%);
}

.temple-character--interactive {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
  animation: none;
  filter: none;
}

.temple-character--interactive img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 0 0.35rem #ffd43b) drop-shadow(0 0 0.75rem rgb(255 168 0 / 75%));
  animation: character-glow-pulse 1.8s ease-in-out infinite;
  transition: filter 160ms ease, transform 160ms ease;
}

.temple-character--interactive:hover img,
.temple-character--interactive:focus-visible img {
  filter: drop-shadow(0 0 0.55rem #ff4fd8) drop-shadow(0 0 1.1rem rgb(255 79 216 / 90%));
  animation: none;
  transform: scale(1.06);
}

.temple-character--interactive:focus-visible {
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
  .temple-character--interactive img {
    animation: none;
  }
}
</style>
