<template>
  <RouterView v-slot="{ Component }">
    <component
      :is="Component"
      :personajes-json="personajesJson"
      :es-noche="esNoche"
    />
  </RouterView>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import personajesJson from './data/personajes.json'

const TIME_API_URL = 'https://timeapi.io/api/time/current/zone?timeZone=Europe/Madrid'
const esNoche = ref(false)
let comprobacionHoraTimer

function actualizarModoNoche(hora) {
  if (!Number.isInteger(hora) || hora < 0 || hora > 23) {
    throw new Error('La hora de Madrid debe ser un entero entre 0 y 23.')
  }

  esNoche.value = hora >= 19 || hora < 9
}

function actualizarModoNocheConHoraLocal() {
  try {
    const horaPart = new Intl.DateTimeFormat('es-ES', {
      timeZone: 'Europe/Madrid',
      hour: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date())
      .find((part) => part.type === 'hour')
    const hora = Number(horaPart?.value)

    actualizarModoNoche(hora)
  } catch (error) {
    console.error('No se pudo calcular la hora local de Madrid:', error)
  }
}

// Consulta la hora de Madrid en la API; si falla, usa la hora local de esa zona horaria.
async function aplicarModoSegunHora() {
  try {
    const response = await fetch(TIME_API_URL)

    if (!response.ok) {
      throw new Error(`Error al consultar la hora: ${response.status}`)
    }

    const data = await response.json()
    const hora = Number(data.hour)

    if (!Number.isInteger(hora) || hora < 0 || hora > 23) {
      throw new Error('La API no devolvio una hora valida')
    }

    actualizarModoNoche(hora)
  } catch (error) {
    console.error('No se pudo consultar la hora de Madrid:', error)
    actualizarModoNocheConHoraLocal()
  }
}

actualizarModoNocheConHoraLocal()

onMounted(() => {
  void aplicarModoSegunHora()
  comprobacionHoraTimer = window.setInterval(actualizarModoNocheConHoraLocal, 60_000)
})

onUnmounted(() => window.clearInterval(comprobacionHoraTimer))
</script>
