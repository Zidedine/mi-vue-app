import { createApp, nextTick, type App as VueApp } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.vue'
import { STORAGE_KEY, type Usuario } from './usuarios'

const ana: Usuario = { dni: '12345678Z', nombre: 'Ana', apellido1: 'Lopez', apellido2: '' }
let app: VueApp | undefined

beforeEach(() => localStorage.clear())
afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.innerHTML = ''
})

function iniciar() {
  const contenedor = document.createElement('div')
  document.body.append(contenedor)
  app = createApp(App)
  app.mount(contenedor)
}

function elemento<T extends Element = HTMLElement>(selector: string): T {
  const encontrado = document.querySelector<T>(selector)
  if (!encontrado) throw new Error(`Elemento no encontrado: ${selector}`)
  return encontrado
}

async function actualizar() {
  await nextTick()
  await nextTick()
}

async function pulsar(selector: string) {
  elemento<HTMLButtonElement>(selector).click()
  await actualizar()
}

async function completar(usuario = ana) {
  for (const campo of ['dni', 'nombre', 'apellido1', 'apellido2'] as const) {
    const input = elemento<HTMLInputElement>(`#${campo}`)
    input.value = usuario[campo]
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
  await actualizar()
}

async function enviar() {
  elemento('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  await actualizar()
}

describe('CRUD en pantalla', () => {
  it('crea, detalla, edita DNI sin tocar otro usuario y persiste tras remontar', async () => {
    const otro = { ...ana, dni: '99999999R', nombre: 'Luis' }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([otro]))
    iniciar()
    await pulsar('.page-heading button')
    expect(document.activeElement?.id).toBe('dni')
    await completar({ ...ana, dni: ' 12345678z ' })
    await enviar()
    expect(elemento('[role="status"]').textContent).toBe('Usuario creado.')
    expect(document.querySelectorAll('tbody tr')).toHaveLength(2)
    await pulsar('[aria-label="Ver detalle de 12345678Z"]')
    expect(elemento('dl').textContent).toContain('Sin segundo apellido')
    expect(document.activeElement?.id).toBe('detail-title')
    await pulsar('[aria-label="Editar 12345678Z"]')
    await completar({ ...ana, dni: '11111111H', nombre: 'Maria', apellido2: 'Diaz' })
    await enviar()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([
      otro, { ...ana, dni: '11111111H', nombre: 'Maria', apellido2: 'Diaz' },
    ])
    app?.unmount()
    iniciar()
    expect(document.querySelectorAll('tbody tr')).toHaveLength(2)
    expect(elemento('tbody').textContent).toContain('Maria')
  })

  it('muestra errores, bloquea duplicados y cancelar conserva el registro', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([ana]))
    iniciar()
    await pulsar('.page-heading button')
    await enviar()
    expect(document.querySelectorAll('[aria-invalid="true"]')).toHaveLength(3)
    expect(document.activeElement?.id).toBe('dni')
    await completar()
    await enviar()
    expect(elemento('#dni-error').textContent).toContain('Ya existe')
    await pulsar('.form-actions button[type="button"]')
    expect(document.querySelector('form')).toBeNull()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([ana])
  })

  it('cancela edicion y restaura foco; confirma o cancela eliminacion', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([ana]))
    iniciar()
    const editar = elemento<HTMLButtonElement>('[aria-label="Editar 12345678Z"]')
    editar.focus()
    await pulsar('[aria-label="Editar 12345678Z"]')
    await completar({ ...ana, nombre: 'Cambio descartado' })
    await pulsar('.form-actions button[type="button"]')
    expect(document.activeElement).toBe(editar)
    expect(elemento('tbody').textContent).toContain('Ana')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([ana])
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false)
    await pulsar('[aria-label="Eliminar 12345678Z"]')
    expect(document.querySelectorAll('tbody tr')).toHaveLength(1)
    confirmar.mockReturnValue(true)
    await pulsar('[aria-label="Eliminar 12345678Z"]')
    expect(document.body.textContent).toContain('Tu directorio empieza aquí')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([])
  })

  it('mantiene borrador y lista si falla la escritura', async () => {
    iniciar()
    await pulsar('.page-heading button')
    await completar()
    const escritura = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('cuota') })
    await enviar()
    expect(elemento('[role="alert"]').textContent).toContain('No se pudo guardar')
    expect(document.querySelectorAll('tbody tr')).toHaveLength(0)
    expect(elemento<HTMLInputElement>('#nombre').value).toBe('Ana')
    expect(elemento('[role="status"]').textContent).toBe('')
    escritura.mockRestore()
    await enviar()
    expect(document.querySelectorAll('tbody tr')).toHaveLength(1)
  })

  it.each(['corrupto', JSON.stringify([ana, ana])])('bloquea datos invalidos sin borrarlos', (datos) => {
    localStorage.setItem(STORAGE_KEY, datos)
    iniciar()
    expect(document.querySelector('[role="alert"]')).not.toBeNull()
    expect(elemento<HTMLButtonElement>('.page-heading button').disabled).toBe(true)
    expect(document.body.textContent).toContain('Datos no disponibles')
    expect(localStorage.getItem(STORAGE_KEY)).toBe(datos)
  })

  it('expone acceso bloqueado y no presenta un estado vacio correcto', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denegado') })
    iniciar()
    expect(elemento('[role="alert"]').textContent).toContain('No se puede leer')
    expect(document.body.textContent).toContain('Datos no disponibles')
  })

  it('detecta cambios externos y conserva el borrador sin sobrescribirlos', async () => {
    iniciar()
    await pulsar('.page-heading button')
    await completar()
    const externos = JSON.stringify([{ ...ana, dni: '99999999R' }])
    localStorage.setItem(STORAGE_KEY, externos)
    await enviar()
    expect(elemento('[role="alert"]').textContent).toContain('otra pestaña')
    expect(elemento<HTMLButtonElement>('button[type="submit"]').disabled).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(externos)
    expect(elemento<HTMLInputElement>('#dni').value).toBe(ana.dni)
  })
})
