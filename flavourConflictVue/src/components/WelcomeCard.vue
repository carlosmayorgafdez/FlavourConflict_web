<script setup>
import BaseButton from './BaseButton.vue'

const emit = defineEmits(['next'])
</script>

<template>
  <section class="nes-container is-rounded onboarding-card">
    <h2 class="card-title">Bienvenido a Flavour Conflict</h2>
    <p class="card-text">
      Explora los dos reinos y descubre tu propia interpretación de los hechos que provocaron el conflicto.
      Busca personajes en las diferentes zonas del mapa y habla con ellos para conocer sus versiones de lo sucedido.
      Cuando termines la partida, podrás compartir tu versión de esta historia.
    </p>
    <BaseButton
      class="nes-btn next-button"
      type="button"
      aria-label="Aceptar y continuar"
      @click="emit('next')"
    >
      Aceptar
    </BaseButton>
  </section>
</template>

<style scoped>
.onboarding-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  width: min(32rem, calc(100vw - 3rem));
  box-sizing: border-box;
  background-color: #fff;
}

.card-title {
  margin: 0;
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(0.75rem, 2.4vw, 1rem);
  line-height: 1.8;
  text-align: center;
}

.card-text {
  margin: 0;
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(0.55rem, 1.6vw, 0.7rem);
  line-height: 1.9;
  text-align: center;
}

.next-button {
  color: #fff;
  background-color: #f7931e;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
}

.next-button::after {
  box-shadow: inset -4px -4px #d97718;
}

.next-button:hover {
  color: #fff;
  background-color: #f7931e;
}

.next-button:hover::after {
  box-shadow: inset -6px -6px #d97718;
}
</style>
