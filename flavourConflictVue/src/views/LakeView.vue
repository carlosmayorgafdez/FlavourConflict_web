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

const lakeCharacters = [
  { id: 'Personaje salado genérico 2', left: '10.5%', bottom: '58%', size: '6%' },
  { id: 'Personaje salado genérico 2', left: '60.5%', bottom: '53%', size: '7.5%' },
  { id: 'Personaje salado genérico 1', left: '64%', bottom: '54%', size: '8%' },
  { id: 'Soldado salado 1', left: '18.5%', bottom: '49%', size: '7%' },
  { id: 'Soldado salado 1', left: '81%', bottom: '46%', size: '8.5%' },
  { id: 'Soldado salado 1', left: '89%', bottom: '36%', size: '8.5%' },
  { id: 'Tullido salado', interactive: true, left: '25%', bottom: '41%', size: '10%' },
  { id: 'Oficial salada', interactive: true, left: '74.5%', bottom: '41%', size: '10%' },
  { id: 'Soldado salado 2', left: '6%', bottom: '39%', size: '7%' },
  { id: 'Soldado salado 2', left: '83%', bottom: '39%', size: '8.5%' },
  { id: 'Soldado salado 2', left: '94.5%', bottom: '24%', size: '8.5%' },
  { id: 'Personaje salado genérico 1', left: '4%', bottom: '22%', size: '7%' },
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
    class="lake-scene"
    :class="{ 'is-dragging': dragging }"
    role="region"
    tabindex="0"
    aria-label="Escenario del lago. Usa las flechas del teclado, arrastra o desliza para desplazarte."
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @keydown="onKeyDown"
    @focusin="onFocusIn"
  >
    <div ref="contentRef" class="lake-canvas" :style="panStyle">
      <img class="kingdom-image" :src="resolveImagePath('/img/escenarios/LAGO_SOJA.webp', props.esNoche)" alt="Lago de soja del reino salado" />
      <template v-for="(character, index) in lakeCharacters" :key="`${character.id}-${index}`">
        <BaseButton
          v-if="character.interactive"
          type="button"
          class="lake-character lake-character--interactive"
          :aria-label="`Hablar con ${character.nombre}`"
          :title="character.nombre"
          :style="{ left: character.left, bottom: character.bottom, width: character.size }"
          @click.stop="openDialogue(character, $event)"
        >
          <img :src="resolveImagePath(`/img/${character.imagen}`)" alt="" />
        </BaseButton>
        <img
          v-else
          class="lake-character"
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
.lake-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: pan-y;
  cursor: grab;
}

.lake-scene.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.lake-scene:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -8px;
  box-shadow: inset 0 0 0 6px #000;
}

.lake-canvas {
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

.lake-character {
  position: absolute;
  z-index: 1;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  pointer-events: none;
  transform: translateX(-50%);
}

.lake-character--interactive {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  pointer-events: auto;
  cursor: pointer;
  animation: none;
  filter: none;
}

.lake-character--interactive img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 0 0.35rem #ffd43b) drop-shadow(0 0 0.75rem rgb(255 168 0 / 75%));
  animation: character-glow-pulse 1.8s ease-in-out infinite;
  transition: filter 160ms ease, transform 160ms ease;
}

.lake-character--interactive:hover img,
.lake-character--interactive:focus-visible img {
  filter: drop-shadow(0 0 0.55rem #ff4fd8) drop-shadow(0 0 1.1rem rgb(255 79 216 / 90%));
  animation: none;
  transform: scale(1.06);
}

.lake-character--interactive:focus-visible {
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
  .lake-character--interactive img {
    animation: none;
  }
}
</style>
