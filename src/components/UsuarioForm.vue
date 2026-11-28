<script setup lang="ts">
import { nextTick, onMounted, reactive, ref } from 'vue'
import {
  camposUsuario, normalizarUsuario, validarUsuario,
  type ErroresUsuario, type Usuario,
} from '../usuarios'

const props = defineProps<{
  usuario?: Usuario
  usuarios: readonly Usuario[]
  bloqueado: boolean
}>()
const emit = defineEmits<{
  guardar: [usuario: Usuario, dniOriginal?: string]
  cancelar: []
}>()
const borrador = reactive<Usuario>(
  props.usuario ? { ...props.usuario } : { dni: '', nombre: '', apellido1: '', apellido2: '' },
)
const errores = ref<ErroresUsuario>({})
const formulario = ref<HTMLFormElement>()
const etiquetas: Record<keyof Usuario, string> = {
  dni: 'DNI', nombre: 'Nombre', apellido1: 'Primer apellido', apellido2: 'Segundo apellido',
}

onMounted(() => formulario.value?.querySelector<HTMLInputElement>('input')?.focus())

async function guardar() {
  errores.value = validarUsuario(borrador, props.usuarios, props.usuario?.dni)
  if (Object.keys(errores.value).length) {
    await nextTick()
    formulario.value?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus()
    return
  }
  emit('guardar', normalizarUsuario(borrador), props.usuario?.dni)
}
</script>

<template>
  <section class="panel" aria-labelledby="form-title">
    <p class="eyebrow">{{ usuario ? 'ACTUALIZAR REGISTRO' : 'NUEVO REGISTRO' }}</p>
    <h2 id="form-title">{{ usuario ? 'Editar usuario' : 'Crear usuario' }}</h2>
    <p class="muted">Los campos con * son obligatorios.</p>
    <form ref="formulario" novalidate @submit.prevent="guardar">
      <div v-for="campo in camposUsuario" :key="campo" class="field">
        <label :for="campo">{{ etiquetas[campo] }}{{ campo !== 'apellido2' ? ' *' : '' }}</label>
        <input
          :id="campo"
          v-model="borrador[campo]"
          :name="campo"
          :maxlength="campo === 'dni' ? 20 : 100"
          :required="campo !== 'apellido2'"
          :aria-invalid="Boolean(errores[campo])"
          :aria-describedby="errores[campo] ? `${campo}-error` : undefined"
          :disabled="bloqueado"
          autocomplete="off"
        />
        <p v-if="errores[campo]" :id="`${campo}-error`" class="field-error">{{ errores[campo] }}</p>
      </div>
      <div class="form-actions">
        <button type="submit" class="primary" :disabled="bloqueado">Guardar usuario</button>
        <button type="button" @click="emit('cancelar')">Cancelar</button>
      </div>
    </form>
  </section>
</template>
