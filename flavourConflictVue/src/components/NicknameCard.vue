<script setup>
import { ref } from 'vue'
import BaseButton from './BaseButton.vue'

const emit = defineEmits(['next'])
const nickname = ref('')
const nicknameError = ref('')

function submitNickname() {
  const enteredName = nickname.value.trim()

  if (!enteredName) {
    nicknameError.value = 'Escribe un nombre de usuario para continuar.'
    return
  }

  emit('next', enteredName)
}
</script>

<template>
  <section class="nes-container is-rounded onboarding-card">
    <h2 class="card-title">Escribe tu nombre de usuario</h2>
    <form class="nickname-form" @submit.prevent="submitNickname">
      <label class="nickname-label" for="nickname">Nombre de usuario</label>
      <input
        id="nickname"
        class="nes-input nickname-input"
        name="usuario"
        type="text"
        v-model="nickname"
        autocomplete="nickname"
        required
        :aria-invalid="Boolean(nicknameError)"
        @input="nicknameError = ''"
      />
      <p v-if="nicknameError" class="nickname-error" role="alert">{{ nicknameError }}</p>
      <BaseButton
        class="nes-btn next-button"
        type="submit"
        aria-label="Entrar con este nombre de usuario"
      >
        Entrar
      </BaseButton>
    </form>
  </section>
</template>

<style scoped>
.onboarding-card {
  width: min(32rem, calc(100vw - 3rem));
  box-sizing: border-box;
  background-color: #fff;
}

.card-title {
  margin: 0 0 1.5rem;
  font-family: 'Press Start 2P', monospace;
  font-size: clamp(0.75rem, 2.4vw, 1rem);
  line-height: 1.8;
  text-align: center;
}

.nickname-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.nickname-label,
.nickname-input,
.next-button {
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
}

.nickname-error {
  margin: 0;
  color: #b00020;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.55rem;
  line-height: 1.8;
}

.nickname-input {
  box-sizing: border-box;
  width: 100%;
}

.next-button {
  align-self: center;
  color: #fff;
  background-color: #f7931e;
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
