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

const castleExtras = [
  { id: 'Personaje dulce genérico 1', left: '3%', bottom: '3%', size: '9%' },
  { id: 'Noble dulce 1', left: '9%', bottom: '3%', size: '11%' },
  { id: 'Noble dulce 2', left: '20%', bottom: '4%', size: '12%' },
  { id: 'Noble dulce 2', left: '24%', bottom: '10%', size: '11%' },
  { id: 'Personaje dulce genérico 2', left: '64.5%', bottom: '3%', size: '9%' },
  { id: 'Noble dulce 1', left: '80%', bottom: '3%', size: '11%' },
  { id: 'Personaje dulce genérico 1', left: '87.5%', bottom: '3%', size: '9%' },
  { id: 'Personaje dulce genérico 2', left: '94%', bottom: '3%', size: '9%' },
].map((placement) => ({ ...personajesPorId.get(placement.id), ...placement }))

const reyDulce = personajesPorId.get('Rey dulce')
const condesaDulce = personajesPorId.get('Condesa Dulce')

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
    class="castle-scene"
    :class="{ 'is-dragging': dragging }"
    role="region"
    tabindex="0"
    aria-label="Escenario del castillo. Usa las flechas del teclado, arrastra o desliza para desplazarte."
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @keydown="onKeyDown"
    @focusin="onFocusIn"
  >
    <div ref="contentRef" class="castle-canvas" :style="panStyle">
      <img class="kingdom-image" :src="resolveImagePath('/img/escenarios/CASTILLO.webp', props.esNoche)" alt="Castillo del reino dulce" />
      <img
        v-for="(character, index) in castleExtras"
        :key="`${character.id}-${index}`"
        class="castle-bystander"
        :src="resolveImagePath(`/img/${character.imagen}`)"
        :alt="character.nombre"
        :title="character.nombre"
        :style="{ left: character.left, bottom: character.bottom, width: character.size }"
      />
      <BaseButton
        type="button"
        class="castle-character castle-character--countess"
        :aria-label="`Hablar con ${condesaDulce.nombre}`"
        :title="condesaDulce.nombre"
        @click.stop="openDialogue(condesaDulce, $event)"
      >
        <img :src="resolveImagePath(`/img/${condesaDulce.imagen}`)" alt="" />
      </BaseButton>
      <BaseButton
        type="button"
        class="castle-character castle-character--king"
        :aria-label="`Hablar con ${reyDulce.nombre}`"
        :title="reyDulce.nombre"
        @click.stop="openDialogue(reyDulce, $event)"
      >
        <img :src="resolveImagePath(`/img/${reyDulce.imagen}`)" alt="" />
      </BaseButton>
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
.castle-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: pan-y;
  cursor: grab;
}

.castle-scene.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.castle-scene:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -8px;
  box-shadow: inset 0 0 0 6px #000;
}

.castle-canvas {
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
  object-fit: cover;
}

.castle-canvas .kingdom-image {
  object-fit: fill;
}

.castle-bystander {
  position: absolute;
  z-index: 0;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  pointer-events: none;
  transform: translateX(-50%);
}

.castle-character {
  position: absolute;
  z-index: 1;
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  transform: translateX(-50%);
  animation: none;
  filter: none;
}

.castle-character img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 0 0.35rem #ffd43b) drop-shadow(0 0 0.75rem rgb(255 168 0 / 75%));
  animation: character-glow-pulse 1.8s ease-in-out infinite;
  transition: filter 160ms ease, transform 160ms ease;
}

.castle-character:hover img,
.castle-character:focus-visible img {
  filter: drop-shadow(0 0 0.55rem #ff4fd8) drop-shadow(0 0 1.1rem rgb(255 79 216 / 90%));
  animation: none;
  transform: scale(1.06);
}

.castle-character:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
  box-shadow: 0 0 0 6px #000;
}

.castle-character--king {
  top: 50%;
  left: 50%;
  width: 16%;
  height: 28%;
}

.castle-character--countess {
  top: 72%;
  left: 30%;
  width: 12.5%;
  height: 22%;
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
  .castle-character img {
    animation: none;
  }
}
</style>
