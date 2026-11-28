<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import UsuarioForm from './components/UsuarioForm.vue'
import { ConflictoAlmacenamiento, RepositorioUsuarios, type Usuario } from './usuarios'

type Panel = { tipo: 'formulario'; usuario?: Usuario } | { tipo: 'detalle'; usuario: Usuario }

const usuarios = ref<Usuario[]>([])
const panel = ref<Panel | null>(null)
const error = ref('')
const aviso = ref('')
const bloqueado = ref(false)
const botonNuevo = ref<HTMLButtonElement>()
const tituloDetalle = ref<HTMLHeadingElement>()
const editando = computed(() => panel.value?.tipo === 'formulario')
let repositorio: RepositorioUsuarios | undefined
let focoAnterior: HTMLElement | null = null

function mensajeError(causa: unknown): string {
  return causa instanceof Error ? causa.message : 'Error inesperado. No se han aplicado cambios.'
}

try {
  repositorio = new RepositorioUsuarios(window.localStorage)
  usuarios.value = repositorio.cargar()
} catch (causa) {
  error.value = mensajeError(causa)
  bloqueado.value = true
}

async function abrir(nuevoPanel: Panel) {
  focoAnterior = document.activeElement instanceof HTMLElement ? document.activeElement : null
  aviso.value = ''
  panel.value = nuevoPanel
  await nextTick()
  if (nuevoPanel.tipo === 'detalle') tituloDetalle.value?.focus()
}

async function cerrar() {
  panel.value = null
  await nextTick()
  if (focoAnterior?.isConnected) focoAnterior.focus()
  else botonNuevo.value?.focus()
}

function persistir(datos: Usuario[]): boolean {
  error.value = ''
  aviso.value = ''
  try {
    if (!repositorio || bloqueado.value) throw new Error('Almacenamiento no disponible. Recarga para continuar.')
    usuarios.value = repositorio.guardar(datos)
    return true
  } catch (causa) {
    error.value = mensajeError(causa)
    if (causa instanceof ConflictoAlmacenamiento) bloqueado.value = true
    return false
  }
}

function guardar(usuario: Usuario, dniOriginal?: string) {
  const datos = dniOriginal === undefined
    ? [...usuarios.value, usuario]
    : usuarios.value.map((otro) => otro.dni === dniOriginal ? usuario : otro)
  if (persistir(datos)) {
    aviso.value = dniOriginal === undefined ? 'Usuario creado.' : 'Usuario actualizado.'
    void cerrar()
  }
}

function eliminar(usuario: Usuario) {
  if (!window.confirm(`¿Eliminar a ${usuario.nombre} ${usuario.apellido1} (${usuario.dni})? Esta acción no se puede deshacer.`)) return
  if (persistir(usuarios.value.filter((otro) => otro.dni !== usuario.dni))) {
    aviso.value = 'Usuario eliminado.'
    void cerrar()
  }
}

function recargar() {
  window.location.reload()
}
</script>

<template>
  <header class="topbar">
    <div class="brand"><span class="brand-mark" aria-hidden="true">U</span>Directorio</div>
    <span class="local-badge">Solo en este navegador</span>
  </header>

  <main>
    <div class="page-heading">
      <div>
        <p class="eyebrow">GESTIÓN DE REGISTROS</p>
        <h1>Usuarios</h1>
        <p class="muted">Consulta y organiza los datos de tu directorio local.</p>
      </div>
      <button
        ref="botonNuevo"
        type="button"
        class="primary"
        :disabled="bloqueado || editando"
        @click="abrir({ tipo: 'formulario' })"
      >+ Nuevo usuario</button>
    </div>

    <div v-if="error" class="alert error" role="alert">
      <p>{{ error }}</p>
      <button v-if="bloqueado" type="button" @click="recargar">Recargar</button>
    </div>
    <p class="status" role="status" aria-live="polite">{{ aviso }}</p>

    <div class="workspace" :class="{ 'with-panel': panel }">
      <section class="directory card" aria-labelledby="list-title">
        <div class="card-heading">
          <h2 id="list-title">Todos los usuarios</h2>
          <span class="count">{{ usuarios.length }}</span>
        </div>
        <div v-if="bloqueado && !usuarios.length" class="empty">
          <h3>Datos no disponibles</h3>
          <p>Resuelve el error de almacenamiento y recarga.</p>
        </div>
        <div v-else-if="!usuarios.length" class="empty">
          <span class="empty-icon" aria-hidden="true">U</span>
          <h3>Tu directorio empieza aquí</h3>
          <p>Crea el primer usuario con el botón «Nuevo usuario».</p>
        </div>
        <div v-else class="table-scroll">
          <table>
            <caption class="sr-only">Usuarios guardados en este navegador</caption>
            <thead>
              <tr><th scope="col">DNI</th><th scope="col">Nombre</th><th scope="col">Primer apellido</th><th scope="col">Segundo apellido</th><th scope="col">Acciones</th></tr>
            </thead>
            <tbody>
              <tr v-for="usuario in usuarios" :key="usuario.dni">
                <th scope="row" class="dni">{{ usuario.dni }}</th>
                <td>{{ usuario.nombre }}</td>
                <td>{{ usuario.apellido1 }}</td>
                <td>{{ usuario.apellido2 || '—' }}</td>
                <td>
                  <div class="row-actions">
                    <button type="button" :disabled="editando" :aria-label="`Ver detalle de ${usuario.dni}`" @click="abrir({ tipo: 'detalle', usuario })">Detalle</button>
                    <button type="button" :disabled="bloqueado || editando" :aria-label="`Editar ${usuario.dni}`" @click="abrir({ tipo: 'formulario', usuario })">Editar</button>
                    <button type="button" class="danger" :disabled="bloqueado || editando" :aria-label="`Eliminar ${usuario.dni}`" @click="eliminar(usuario)">Eliminar</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="card-footer">{{ usuarios.length }} {{ usuarios.length === 1 ? 'usuario registrado' : 'usuarios registrados' }}</div>
      </section>

      <UsuarioForm
        v-if="panel?.tipo === 'formulario'"
        :usuario="panel.usuario"
        :usuarios="usuarios"
        :bloqueado="bloqueado"
        @guardar="guardar"
        @cancelar="cerrar"
      />
      <section v-else-if="panel?.tipo === 'detalle'" class="panel" aria-labelledby="detail-title">
        <p class="eyebrow">FICHA DEL USUARIO</p>
        <h2 id="detail-title" ref="tituloDetalle" tabindex="-1">Detalle del usuario</h2>
        <dl>
          <dt>DNI</dt><dd class="dni">{{ panel.usuario.dni }}</dd>
          <dt>Nombre</dt><dd>{{ panel.usuario.nombre }}</dd>
          <dt>Primer apellido</dt><dd>{{ panel.usuario.apellido1 }}</dd>
          <dt>Segundo apellido</dt><dd>{{ panel.usuario.apellido2 || 'Sin segundo apellido' }}</dd>
        </dl>
        <div class="form-actions">
          <button type="button" class="primary" :disabled="bloqueado" @click="abrir({ tipo: 'formulario', usuario: panel.usuario })">Editar usuario</button>
          <button type="button" @click="cerrar">Cerrar detalle</button>
        </div>
      </section>
    </div>
    <footer class="page-footer">Datos locales · Sin sincronización · Usa datos ficticios</footer>
  </main>
</template>
