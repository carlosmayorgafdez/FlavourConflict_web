<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import BaseButton from '../components/BaseButton.vue'
import CornerNut from '../components/CornerNut.vue'
import DirectionArrows from '../components/DirectionArrows.vue'
import NicknameCard from '../components/NicknameCard.vue'
import { useScenePan } from '../composables/useScenePan'
import { resolveImagePath } from '../utils/resolveImagePath'
import WelcomeCard from '../components/WelcomeCard.vue'

const props = defineProps({
  personajesJson: { type: Array, required: true },
  esNoche: { type: Boolean, default: false },
})

const {
  viewportRef: kingdomMapViewportRef,
  contentRef: kingdomMapContentRef,
  panStyle: kingdomMapPanStyle,
  dragging: kingdomMapDragging,
  hasHorizontalOverflow: kingdomMapHasHorizontalOverflow,
  hasVerticalOverflow: kingdomMapHasVerticalOverflow,
  canPanLeft: canPanKingdomLeft,
  canPanRight: canPanKingdomRight,
  canPanUp: canPanKingdomUp,
  canPanDown: canPanKingdomDown,
  movePan: moveKingdomMap,
  onPointerDown: onKingdomMapPointerDown,
  onPointerMove: onKingdomMapPointerMove,
  onPointerUp: onKingdomMapPointerUp,
  onPointerCancel: onKingdomMapPointerCancel,
  onKeyDown: onKingdomMapKeyDown,
  onFocusIn: onKingdomMapFocusIn,
  cancelClickAfterPan: cancelKingdomMapClick,
} = useScenePan()

const hoveredSide = ref('')
const previousScreen = ref('home')
const personajes = ref([])
const nicknameFormGeneration = ref(0)
const nickname = ref(
  typeof localStorage === 'undefined' ? '' : localStorage.getItem('usuario')?.trim() || '',
)
const opinionText = ref('')
const opinionSubmitting = ref(false)
const opinionSubmitted = ref(false)
const opinionError = ref('')
const opinionsLoading = ref(false)
const opiniones = ref([])
let opinionSubmissionGeneration = 0
let opinionsLoadGeneration = 0
const route = useRoute()
const router = useRouter()
const currentScreen = computed(() => route.meta.screen || 'home')
const homeBackground = computed(() =>
  `url("${resolveImagePath('/img/escenarios/REINOS_HOMEPAGE.webp', props.esNoche)}")`,
)
const routeBeforeFinish = ref('home')
const screenRouteNames = {
  home: 'home',
  nickname: 'nickname',
  welcome: 'welcome',
  complete: 'kingdom-selection',
  'sweet-kingdom': 'sweet-kingdom',
  'salty-kingdom': 'salty-kingdom',
  finished: 'finished',
}
const landmarkRouteNames = {
  castle: 'landmark-castle',
  temple: 'landmark-temple',
  lake: 'landmark-lake',
  bar: 'landmark-bar',
}

function normalizarIdPersonaje(id) {
  return String(id ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function dialogoDe(id) {
  const idNormalizado = normalizarIdPersonaje(id)
  const personaje = personajes.value.find(
    (item) =>
      item.id === id ||
      normalizarIdPersonaje(item.id) === idNormalizado ||
      normalizarIdPersonaje(item.nombre) === idNormalizado,
  )

  return personaje?.dialogo
}

onMounted(async () => {
  try {
    if (!db) {
      throw new Error('Rellena las variables VITE_FIREBASE_* del archivo .env para conectar Firestore.')
    }

    const snapshot = await getDocs(collection(db, 'Personajes'))
    personajes.value = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch (error) {
    console.error('Error al cargar personajes de Firestore:', error)
  }
})

onMounted(() => {
  const savedUser = localStorage.getItem('usuario')?.trim() || ''
  nickname.value = savedUser
  opinionSubmitted.value = localStorage.getItem('opinionEnviada') === 'true'

  if (!savedUser) {
    router.replace({ name: 'nickname' })
  } else if (['home', 'nickname', 'welcome'].includes(currentScreen.value)) {
    router.replace({ name: 'kingdom-selection' })
  }

  if (opinionSubmitted.value) {
    loadOpinions()
  }
})

async function loadOpinions() {
  const loadGeneration = ++opinionsLoadGeneration
  opinionError.value = ''
  opinionsLoading.value = true

  try {
    if (!db) {
      throw new Error('No se pudo conectar con Firebase.')
    }

    const opinionsQuery = query(collection(db, 'opiniones'), orderBy('fecha', 'desc'))
    const snapshot = await getDocs(opinionsQuery)
    if (loadGeneration !== opinionsLoadGeneration) return

    opiniones.value = snapshot.docs.map((document) => ({
      id: document.id,
      ...document.data(),
    }))
  } catch (error) {
    console.error('Error al cargar las opiniones de Firestore:', error)
    if (loadGeneration !== opinionsLoadGeneration) return

    opinionError.value = 'No se pudieron cargar las opiniones. Inténtalo más tarde.'
  } finally {
    if (loadGeneration === opinionsLoadGeneration) {
      opinionsLoading.value = false
    }
  }
}

function updateHoveredSide(event) {
  if (currentScreen.value !== 'complete' || event.pointerType === 'touch') {
    hoveredSide.value = ''
    return
  }

  const bounds = event.currentTarget.getBoundingClientRect()
  hoveredSide.value = event.clientX < bounds.left + bounds.width / 2 ? 'left' : 'right'
}

function clearHoveredSide() {
  hoveredSide.value = ''
}

function selectKingdom(screen) {
  hoveredSide.value = ''
  router.push({ name: screenRouteNames[screen] })
}

function showLandmark(landmark) {
  previousScreen.value = currentScreen.value
  router.push({ name: landmarkRouteNames[landmark] })
}

function goBack() {
  const targetRoute =
    currentScreen.value === 'landmark'
      ? route.meta.returnRoute || screenRouteNames[previousScreen.value]
      : screenRouteNames.complete
  router.push({ name: targetRoute })
}

function goToKingdomSelection() {
  hoveredSide.value = ''
  router.push({ name: screenRouteNames.complete })
}

function showWelcome(playerNickname) {
  const usuario = playerNickname.trim()
  if (!usuario) return

  nickname.value = usuario
  localStorage.setItem('usuario', usuario)
  router.push({ name: screenRouteNames.welcome })
}

function finishWelcome() {
  router.push({ name: screenRouteNames.complete })
}

function startGame() {
  if (localStorage.getItem('usuario')) {
    router.push({ name: 'kingdom-selection' })
    return
  }

  router.push({ name: screenRouteNames.nickname })
}

function restartGame() {
  opinionSubmissionGeneration += 1
  opinionsLoadGeneration += 1
  localStorage.removeItem('usuario')
  localStorage.removeItem('opinionEnviada')
  nicknameFormGeneration.value += 1
  nickname.value = ''
  hoveredSide.value = ''
  previousScreen.value = 'home'
  routeBeforeFinish.value = 'home'
  opinionText.value = ''
  opinionSubmitting.value = false
  opinionSubmitted.value = false
  opinionError.value = ''
  opinionsLoading.value = false
  opiniones.value = []
  opinionError.value = ''
  router.push({ name: 'home' })
}

function finishGame() {
  hoveredSide.value = ''
  if (currentScreen.value !== 'finished') {
    routeBeforeFinish.value = route.name || 'home'
    opinionText.value = ''
    opinionError.value = ''
  }
  router.push({ name: 'finished' })
}

function closeFinishScreen() {
  router.push({ name: routeBeforeFinish.value })
}

async function submitOpinion() {
  const opinion = opinionText.value.trim()
  if (opinionSubmitting.value || opinionSubmitted.value) return

  opinionError.value = ''
  if (!opinion) {
    opinionError.value = 'Escribe tu opinión antes de enviarla.'
    return
  }

  if (opinion.length > 500) {
    opinionError.value = 'La opinión no puede superar los 500 caracteres.'
    return
  }

  if (!db) {
    opinionError.value = 'No se pudo conectar con Firebase. Inténtalo más tarde.'
    return
  }

  opinionSubmitting.value = true
  const submissionGeneration = opinionSubmissionGeneration
  try {
    await addDoc(collection(db, 'opiniones'), {
      usuario: localStorage.getItem('usuario'),
      opinion,
      fecha: serverTimestamp(),
    })
    if (submissionGeneration !== opinionSubmissionGeneration) return

    localStorage.setItem('opinionEnviada', 'true')
    opinionSubmitted.value = true
    await loadOpinions()
  } catch (error) {
    if (submissionGeneration !== opinionSubmissionGeneration) return

    console.error('Error al guardar la opinión en Firestore:', error)
    opinionError.value = 'No se pudo enviar la opinión. Comprueba la conexión e inténtalo de nuevo.'
  } finally {
    if (submissionGeneration === opinionSubmissionGeneration) {
      opinionSubmitting.value = false
    }
  }
}
</script>

<template>
  <main
    id="main-content"
    class="landing-screen"
    tabindex="-1"
    @pointermove="updateHoveredSide"
    @pointerleave="clearHoveredSide"
  >
    <Transition name="screen" mode="out-in">
      <section
        v-if="currentScreen === 'sweet-kingdom' || currentScreen === 'salty-kingdom' || currentScreen === 'landmark'"
        :key="currentScreen"
        class="kingdom-screen"
      >
        <RouterView
          v-if="currentScreen === 'landmark'"
          v-slot="{ Component }"
        >
          <component
            :is="Component"
            :dialogo-de="dialogoDe"
            :personajes-json="props.personajesJson"
            :es-noche="props.esNoche"
          />
        </RouterView>
        <div
          v-else
          ref="kingdomMapViewportRef"
          class="kingdom-map-viewport"
          :class="{ 'is-dragging': kingdomMapDragging }"
          role="region"
          tabindex="0"
          aria-label="Mapa del reino. Usa las flechas del teclado, arrastra con el ratón o desliza para explorar."
          @pointerdown="onKingdomMapPointerDown"
          @pointermove="onKingdomMapPointerMove"
          @pointerup="onKingdomMapPointerUp"
          @pointercancel="onKingdomMapPointerCancel"
          @click.capture="cancelKingdomMapClick"
          @keydown="onKingdomMapKeyDown"
          @focusin="onKingdomMapFocusIn"
        >
          <div
            ref="kingdomMapContentRef"
            class="kingdom-map"
            :style="kingdomMapPanStyle"
            :class="currentScreen === 'sweet-kingdom' ? 'kingdom-map--sweet' : 'kingdom-map--salty'"
          >
            <img
              class="kingdom-image"
              :src="resolveImagePath(currentScreen === 'sweet-kingdom' ? '/img/escenarios/REINO_DULCE.webp' : '/img/escenarios/REINO_SALADO.webp', props.esNoche)"
              :alt="currentScreen === 'sweet-kingdom' ? 'Reino dulce' : 'Reino salado'"
            />
            <template v-if="currentScreen === 'sweet-kingdom'">
              <BaseButton
                type="button"
                class="landmark-hotspot landmark-hotspot--castle"
                aria-label="Entrar al castillo"
                @click.stop="showLandmark('castle')"
              ></BaseButton>
              <BaseButton
                type="button"
                class="landmark-hotspot landmark-hotspot--temple"
                aria-label="Entrar al templo"
                @click.stop="showLandmark('temple')"
              ></BaseButton>
            </template>
            <template v-else>
              <BaseButton
                type="button"
                class="landmark-hotspot landmark-hotspot--lake"
                aria-label="Acercarse al lago de soja"
                @click.stop="showLandmark('lake')"
              ></BaseButton>
              <BaseButton
                type="button"
                class="landmark-hotspot landmark-hotspot--bar"
                aria-label="Entrar al edificio central"
                @click.stop="showLandmark('bar')"
              ></BaseButton>
            </template>
          </div>
        </div>
        <DirectionArrows
          v-if="currentScreen !== 'landmark'"
          :has-horizontal-overflow="kingdomMapHasHorizontalOverflow"
          :has-vertical-overflow="kingdomMapHasVerticalOverflow"
          :can-pan-left="canPanKingdomLeft"
          :can-pan-right="canPanKingdomRight"
          :can-pan-up="canPanKingdomUp"
          :can-pan-down="canPanKingdomDown"
          @move="moveKingdomMap"
        />
        <div class="kingdom-navigation">
          <BaseButton
            type="button"
            class="nes-btn back-button"
            aria-label="Volver a la selección de reinos"
            @click="goBack"
          >
            Volver
          </BaseButton>
          <BaseButton
            type="button"
            class="nes-btn home-button"
            aria-label="Volver a la selección de reinos"
            title="Volver a la selección de reinos"
            @click.stop="goToKingdomSelection"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M1.5 7 8 1.5 14.5 7M3.5 6.5V14.5H6.5V10H9.5V14.5H12.5V6.5"
                fill="none"
                stroke="currentColor"
                stroke-linecap="square"
                stroke-linejoin="miter"
                stroke-width="2"
              />
            </svg>
          </BaseButton>
        </div>
      </section>
      <section v-else key="home" class="home-screen">
        <div
          class="image-background"
          :style="{ '--scene-background': homeBackground }"
          :class="{
            'image-background--intro': currentScreen !== 'complete',
            'image-background--selecting': currentScreen === 'complete',
            'image-background--left-hovered': hoveredSide === 'left',
            'image-background--right-hovered': hoveredSide === 'right',
          }"
          aria-hidden="true"
        >
          <span class="image-background__base"></span>
          <span class="image-background__highlight image-background__highlight--left"></span>
          <span class="image-background__highlight image-background__highlight--right"></span>
        </div>
        <div v-if="currentScreen === 'complete'" class="kingdom-choice">
          <BaseButton
            type="button"
            class="kingdom-choice__button kingdom-choice__button--left"
            aria-label="Elegir el reino dulce"
            @focus="hoveredSide = 'left'"
            @blur="clearHoveredSide"
            @click="selectKingdom('sweet-kingdom')"
          />
          <BaseButton
            type="button"
            class="kingdom-choice__button kingdom-choice__button--right"
            aria-label="Elegir el reino salado"
            @focus="hoveredSide = 'right'"
            @blur="clearHoveredSide"
            @click="selectKingdom('salty-kingdom')"
          />
        </div>
        <template v-if="currentScreen === 'home'">
          <h1 class="page-title">FLAVOUR CONFLICT</h1>
          <div class="start-button-depth">
            <BaseButton
              type="button"
              class="start-button"
              aria-label="Iniciar partida"
              @click.stop="startGame"
            >
              START
            </BaseButton>
          </div>
        </template>
        <NicknameCard
          v-else-if="currentScreen === 'nickname'"
          :key="nicknameFormGeneration"
          @next="showWelcome"
        />
        <WelcomeCard v-else-if="currentScreen === 'welcome'" @next="finishWelcome" />
        <section v-else-if="currentScreen === 'finished'" class="nes-container is-rounded finish-card">
          <template v-if="opinionSubmitted">
            <header class="finish-card__header">
              <h1 class="finish-card__title">Opiniones de otros jugadores</h1>
            </header>
            <section class="finish-card__reviews" aria-label="Opiniones de otros jugadores">
              <p v-if="opinionsLoading" class="finish-card__message">Cargando opiniones...</p>
              <p v-else-if="opinionError" class="finish-card__message finish-card__message--error" role="alert">
                {{ opinionError }}
              </p>
              <article
                v-for="opinion in opiniones"
                :key="opinion.id"
                class="nes-container is-rounded finish-card__review"
              >
                <strong class="finish-card__review-nickname">{{ opinion.usuario }}</strong>
                <p class="finish-card__review-text">{{ opinion.opinion }}</p>
              </article>
            </section>
            <BaseButton
              class="nes-btn finish-card__button"
              type="button"
              aria-label="Rejugar la partida"
              @click="restartGame"
            >
              Rejugar partida
            </BaseButton>
          </template>
          <template v-else>
            <header class="finish-card__header">
              <h1 class="finish-card__title">{{ nickname || 'Jugador' }}</h1>
              <BaseButton
                class="nes-btn finish-card__close"
                type="button"
                aria-label="Cerrar y volver a la partida"
                @click="closeFinishScreen"
              >
                X
              </BaseButton>
            </header>
            <form class="finish-card__form" @submit.prevent="submitOpinion">
              <label class="finish-card__label" for="opinion-text">Tu opinión:</label>
              <textarea
                id="opinion-text"
                v-model="opinionText"
                class="nes-textarea finish-card__textarea"
                name="opinion"
                rows="10"
                maxlength="500"
                required
              ></textarea>
              <p v-if="opinionError" class="finish-card__message finish-card__message--error" role="alert">
                {{ opinionError }}
              </p>
              <BaseButton
                class="nes-btn finish-card__button"
                type="submit"
                aria-label="Enviar opinión"
                :disabled="opinionSubmitting"
              >
                {{ opinionSubmitting ? 'Enviando...' : 'Enviar opinión' }}
              </BaseButton>
              <BaseButton
                class="nes-btn finish-card__back"
                type="button"
                aria-label="Volver a la partida"
                @click="closeFinishScreen"
              >
                Volver a la partida
              </BaseButton>
            </form>
          </template>
        </section>
      </section>
    </Transition>
    <CornerNut @restart="restartGame" @finish="finishGame" />
  </main>
</template>

<style scoped>
.landing-screen {
  position: relative;
  display: grid;
  min-height: 100vh;
  place-items: center;
  isolation: isolate;
  box-sizing: border-box;
  padding: 1.5rem;
  background-color: #bde7ff;
}

.screen-enter-active,
.screen-leave-active {
  transition: opacity 280ms ease;
}

.screen-enter-from,
.screen-leave-to {
  opacity: 0;
}

.kingdom-screen.screen-enter-active,
.kingdom-screen.screen-leave-active {
  transition: opacity 280ms ease, transform 280ms ease;
}

.kingdom-screen.screen-enter-from,
.kingdom-screen.screen-leave-to {
  transform: translateY(0.5rem);
}

.home-screen {
  position: relative;
  display: grid;
  width: 100%;
  min-height: calc(100vh - 3rem);
  place-items: center;
}

.kingdom-choice {
  position: absolute;
  inset: -1.5rem;
  z-index: 0;
  pointer-events: none;
}

.kingdom-choice__button {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
}

.kingdom-choice__button--left {
  left: 0;
}

.kingdom-choice__button--right {
  right: 0;
}

.finish-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: min(48rem, calc(100vw - 3rem));
  box-sizing: border-box;
  background-color: #fff;
}

.finish-card__title {
  margin: 0;
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(0.8rem, 3vw, 1.25rem);
  line-height: 1.8;
  text-align: center;
}

.finish-card__header {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.finish-card__close {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 2rem;
  height: 2rem;
  padding: 0;
  color: #fff;
  background-color: #f7931e;
  font-family: 'Press Start 2P', monospace;
}

.finish-card__close::after,
.finish-card__back::after {
  box-shadow: inset -4px -4px #d97718;
}

.finish-card__close:hover,
.finish-card__back:hover {
  color: #fff;
  background-color: #f7931e;
}

.finish-card__close:hover::after,
.finish-card__back:hover::after {
  box-shadow: inset -6px -6px #d97718;
}

.finish-card__form {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 1rem;
  width: 100%;
}

.finish-card__reviews {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
}

.finish-card__review {
  box-sizing: border-box;
  width: 100%;
  background-color: #fffdf6;
}

.finish-card__review-nickname {
  margin: 0 0 0.65rem;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.finish-card__review-text {
  margin: 0;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.55rem;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.finish-card__label {
  font-family: 'Press Start 2P', monospace;
  font-size: 0.7rem;
  line-height: 1.8;
}

.finish-card__textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 18rem;
  resize: vertical;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.7rem;
  line-height: 1.8;
}

.finish-card__message {
  margin: 0;
  font-size: 0.85rem;
}

.finish-card__message--error {
  color: #b00020;
}

.finish-card__button {
  align-self: center;
  color: #fff;
  background-color: #f7931e;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
}

.finish-card__back {
  align-self: center;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.6rem;
}

.kingdom-screen {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
}

.kingdom-map-viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  cursor: grab;
  user-select: none;
}

.kingdom-map-viewport.is-dragging {
  cursor: grabbing;
}

.kingdom-map-viewport:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -8px;
  box-shadow: inset 0 0 0 6px #000;
}

.kingdom-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.kingdom-map {
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100%, 200vh);
  aspect-ratio: 2 / 1;
  transform: translate(
    calc(-50% + var(--scene-pan-x, 0px)),
    calc(-50% + var(--scene-pan-y, 0px))
  );
}

.kingdom-map .kingdom-image {
  object-fit: fill;
}

.landmark-hotspot {
  position: absolute;
  z-index: 1;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.landmark-hotspot:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -6px;
  box-shadow: inset 0 0 0 9px #000;
}

.landmark-hotspot::before {
  position: absolute;
  inset: 0;
  --landmark-glow: 255, 255, 255;

  content: '';
  border: clamp(2px, 0.35vw, 5px) solid rgba(var(--landmark-glow), 45%);
  border-radius: 0.6rem;
  background: transparent;
  box-shadow: 0 0 0.35rem rgba(var(--landmark-glow), 25%),
    inset 0 0 0.35rem rgba(var(--landmark-glow), 8%);
  filter: drop-shadow(0 0 0.35rem rgba(var(--landmark-glow), 30%))
    drop-shadow(0 0 0.7rem rgba(var(--landmark-glow), 20%));
  animation: landmark-hotspot-pulse 1.8s ease-in-out infinite;
  pointer-events: none;
}

.landmark-hotspot:hover::before,
.landmark-hotspot:focus-visible::before {
  border-color: rgba(var(--landmark-glow), 95%);
  box-shadow: 0 0 0.65rem rgba(var(--landmark-glow), 75%),
    inset 0 0 0.45rem rgba(var(--landmark-glow), 18%);
  filter: drop-shadow(0 0 0.6rem rgba(var(--landmark-glow), 80%))
    drop-shadow(0 0 1rem rgba(var(--landmark-glow), 60%));
  animation: none;
  opacity: 1;
}

.landmark-hotspot--castle {
  top: 8%;
  left: 38%;
  width: 25%;
  height: 39%;
}

.landmark-hotspot--temple {
  top: 39%;
  left: 62%;
  width: 19%;
  height: 25%;
}

.landmark-hotspot--lake {
  top: 48%;
  left: 9%;
  width: 53%;
  height: 38%;
}

.landmark-hotspot--bar {
  top: 10%;
  left: 38%;
  width: 36%;
  height: 38%;
}

@keyframes landmark-hotspot-pulse {
  0%,
  100% {
    opacity: 0.5;
  }

  50% {
    opacity: 0.75;
  }
}

@media (prefers-reduced-motion: reduce) {
  .landmark-hotspot::before {
    animation: none;
  }
}

.kingdom-navigation {
  position: absolute;
  top: calc(1rem + env(safe-area-inset-top));
  left: calc(1rem + env(safe-area-inset-left));
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.back-button,
.home-button {
  padding: 0.75rem 1rem;
  color: #fff;
  background-color: #f7931e;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
}

.back-button::after,
.home-button::after {
  box-shadow: inset -4px -4px #d97718;
}

.back-button:hover,
.home-button:hover {
  color: #fff;
  background-color: #f7931e;
}

.back-button:hover::after,
.home-button:hover::after {
  box-shadow: inset -6px -6px #d97718;
}

.home-button {
  display: grid;
  width: 3rem;
  height: 3rem;
  place-items: center;
  padding: 0.5rem;
}

.home-button svg {
  display: block;
  width: 1.25rem;
  height: 1.25rem;
}

.image-background,
.image-background__base,
.image-background__highlight {
  position: absolute;
  inset: 0;
}

.image-background {
  --fade-width: clamp(1.5rem, 5vw, 4rem);
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.image-background--intro::after {
  position: absolute;
  inset: 0;
  z-index: 1;
  content: '';
  background: rgb(5 17 42 / 82%);
}

.image-background__base,
.image-background__highlight {
  background-image: var(--scene-background, url('/img/img/escenarios/REINOS_HOMEPAGE.webp'));
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}

.image-background__base {
  opacity: 0.6;
}

.image-background--selecting .image-background__base {
  opacity: 1;
  filter: grayscale(1) brightness(0.65);
}

.image-background__highlight {
  opacity: 0;
  z-index: 2;
  transition: opacity 180ms ease;
}

.image-background__highlight--left {
  -webkit-mask-image: linear-gradient(
    to right,
    #000 0,
    #000 calc(50% - var(--fade-width)),
    transparent calc(50% + var(--fade-width))
  );
  mask-image: linear-gradient(
    to right,
    #000 0,
    #000 calc(50% - var(--fade-width)),
    transparent calc(50% + var(--fade-width))
  );
}

.image-background__highlight--right {
  -webkit-mask-image: linear-gradient(
    to right,
    transparent calc(50% - var(--fade-width)),
    #000 calc(50% + var(--fade-width))
  );
  mask-image: linear-gradient(
    to right,
    transparent calc(50% - var(--fade-width)),
    #000 calc(50% + var(--fade-width))
  );
}

.image-background--left-hovered .image-background__highlight--left,
.image-background--right-hovered .image-background__highlight--right {
  opacity: 1;
}

.page-title {
  width: 60vw;
  max-width: calc(100vw - 3rem);
  margin: 0;
  color: #f7931e;
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(0.75rem, 3.75vw, 6rem);
  font-weight: 700;
  line-height: 1.6;
  -webkit-text-stroke: 2px #000;
  paint-order: stroke fill;
  text-shadow: 1px 1px 0 #b45b18, 2px 2px 0 #b45b18, 3px 3px 0 #000;
  text-align: center;
  transform-origin: center;
  animation: title-pulse 10s ease-in-out infinite;
}

@keyframes title-pulse {
  0%,
  100% {
    transform: scale(1);
  }

  25% {
    transform: scale(0.94);
  }

  75% {
    transform: scale(1.1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .page-title {
    animation: none;
  }

  .screen-enter-active,
  .screen-leave-active,
  .kingdom-screen.screen-enter-active,
  .kingdom-screen.screen-leave-active {
    transition-duration: 1ms;
  }
}

.start-button-depth {
  --pixel-button-shape: polygon(
    6px 0,
    calc(100% - 6px) 0,
    calc(100% - 6px) 2px,
    calc(100% - 2px) 2px,
    calc(100% - 2px) 6px,
    100% 6px,
    100% calc(100% - 6px),
    calc(100% - 2px) calc(100% - 6px),
    calc(100% - 2px) calc(100% - 2px),
    calc(100% - 6px) calc(100% - 2px),
    calc(100% - 6px) 100%,
    6px 100%,
    6px calc(100% - 2px),
    2px calc(100% - 2px),
    2px calc(100% - 6px),
    0 calc(100% - 6px),
    0 6px,
    2px 6px,
    2px 2px,
    6px 2px
  );
  position: absolute;
  top: calc(50% + clamp(2.5rem, 5vw, 6rem));
  left: 50%;
  transform: translateX(-50%);
  isolation: isolate;
}

.start-button-depth::before,
.start-button-depth::after {
  position: absolute;
  inset: 0;
  content: '';
  clip-path: var(--pixel-button-shape);
  pointer-events: none;
}

.start-button-depth::before {
  z-index: -2;
  transform: translate(3px, 3px);
  background-color: #000;
}

.start-button-depth::after {
  z-index: -1;
  transform: translate(1px, 1px);
  background-color: #b45b18;
}

.start-button {
  position: relative;
  min-width: 10rem;
  padding: 0.5rem 1.5rem;
  box-sizing: border-box;
  border: 0;
  clip-path: var(--pixel-button-shape);
  color: #fff;
  background-color: #f7931e;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  line-height: 1.5;
  text-shadow: 1px 1px 0 #b45b18, 2px 2px 0 #b45b18, 3px 3px 0 #000;
  transition: filter 160ms ease;
}

.start-button-depth:hover {
  animation-name: interactive-glow;
}

.start-button:hover {
  animation: none;
  filter: drop-shadow(0 0 0.2rem #fffde7) drop-shadow(0 0 0.45rem #fff176);
}
</style>