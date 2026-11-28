import { describe, expect, it } from 'vitest'
import {
  ConflictoAlmacenamiento, normalizarUsuario, RepositorioUsuarios,
  STORAGE_KEY, validarUsuario, type Usuario,
} from './usuarios'

const ana: Usuario = { dni: '12345678Z', nombre: 'Ana', apellido1: 'Lopez', apellido2: '' }

function almacenamiento(valor: string | null = null) {
  return {
    valor,
    getItem(clave: string) {
      expect(clave).toBe(STORAGE_KEY)
      return this.valor
    },
    setItem(clave: string, nuevo: string) {
      expect(clave).toBe(STORAGE_KEY)
      this.valor = nuevo
    },
  }
}

describe('reglas de usuario', () => {
  it('normaliza DNI y recorta los cuatro campos', () => {
    expect(normalizarUsuario({
      dni: ' 12345678z ', nombre: ' Ana ', apellido1: ' Lopez ', apellido2: ' Diaz ',
    })).toEqual({ ...ana, apellido2: 'Diaz' })
  })

  it('exige campos obligatorios y permite segundo apellido vacio', () => {
    expect(validarUsuario(ana, [])).toEqual({})
    expect(validarUsuario({ dni: ' ', nombre: '', apellido1: ' ', apellido2: '' }, []))
      .toEqual({ dni: 'Este campo es obligatorio.', nombre: 'Este campo es obligatorio.', apellido1: 'Este campo es obligatorio.' })
  })

  it('bloquea DNI equivalente y permite conservar el DNI propio al editar', () => {
    expect(validarUsuario({ ...ana, dni: ' 12345678z ' }, [ana]).dni).toContain('Ya existe')
    expect(validarUsuario(ana, [ana], ana.dni)).toEqual({})
    expect(validarUsuario({ ...ana, dni: '99999999R' }, [ana, { ...ana, dni: '99999999R' }], ana.dni).dni)
      .toContain('Ya existe')
  })

  it('acepta el limite e impide excederlo', () => {
    const limite = { dni: 'X'.repeat(20), nombre: 'N'.repeat(100), apellido1: 'A'.repeat(100), apellido2: 'B'.repeat(100) }
    expect(validarUsuario(limite, [])).toEqual({})
    for (const campo of ['dni', 'nombre', 'apellido1', 'apellido2'] as const) {
      expect(validarUsuario({ ...limite, [campo]: limite[campo] + 'X' }, [])[campo]).toContain('Máximo')
    }
  })
})

describe('persistencia', () => {
  it('empieza vacio y conserva alta, edicion y borrado tras cargar', () => {
    const storage = almacenamiento()
    const repositorio = new RepositorioUsuarios(storage)
    expect(repositorio.cargar()).toEqual([])
    repositorio.guardar([ana])
    expect(new RepositorioUsuarios(storage).cargar()).toEqual([ana])
    const editado = { ...ana, dni: '99999999R', nombre: 'Maria' }
    repositorio.guardar([editado])
    expect(new RepositorioUsuarios(storage).cargar()).toEqual([editado])
    repositorio.guardar([])
    expect(new RepositorioUsuarios(storage).cargar()).toEqual([])
  })

  it.each([
    'no-json', '{}', 'null', '[{}]',
    JSON.stringify([{ ...ana, nombre: 42 }]),
    JSON.stringify([{ ...ana, extra: true }]),
    JSON.stringify([{ ...ana, dni: '' }]),
    JSON.stringify([{ ...ana, nombre: 'x'.repeat(101) }]),
    JSON.stringify([ana, { ...ana, dni: ' 12345678z ' }]),
  ])('no sobrescribe datos corruptos: %s', (valor) => {
    const storage = almacenamiento(valor)
    const repositorio = new RepositorioUsuarios(storage)
    expect(() => repositorio.cargar()).toThrow()
    expect(() => repositorio.guardar([ana])).toThrow('Recarga')
    expect(storage.valor).toBe(valor)
  })

  it('rechaza una lista invalida sin cambiar lo guardado', () => {
    const storage = almacenamiento()
    const repositorio = new RepositorioUsuarios(storage)
    repositorio.cargar()
    expect(() => repositorio.guardar([ana, ana])).toThrow('duplicados')
    expect(storage.valor).toBeNull()
  })

  it('expone lectura bloqueada', () => {
    const storage = { getItem: () => { throw new Error('denegado') }, setItem: () => {} }
    expect(() => new RepositorioUsuarios(storage).cargar()).toThrow('No se puede leer')
  })

  it('expone fallo de escritura y permite reintentar sin perder el estado', () => {
    const storage = almacenamiento()
    const repositorio = new RepositorioUsuarios(storage)
    repositorio.cargar()
    const guardar = storage.setItem
    storage.setItem = () => { throw new Error('cuota') }
    expect(() => repositorio.guardar([ana])).toThrow('No se pudo guardar')
    expect(storage.valor).toBeNull()
    storage.setItem = guardar
    expect(repositorio.guardar([ana])).toEqual([ana])
  })

  it('no sobrescribe cambios de otra pestaña, incluso si borran la clave', () => {
    const storage = almacenamiento()
    const repositorio = new RepositorioUsuarios(storage)
    repositorio.cargar()
    storage.valor = JSON.stringify([ana])
    expect(() => repositorio.guardar([])).toThrow(ConflictoAlmacenamiento)
    repositorio.cargar()
    storage.valor = null
    expect(() => repositorio.guardar([ana])).toThrow(ConflictoAlmacenamiento)
    expect(storage.valor).toBeNull()
  })

  it('expone fallo al comprobar almacenamiento antes de escribir', () => {
    const storage = almacenamiento()
    const repositorio = new RepositorioUsuarios(storage)
    repositorio.cargar()
    storage.getItem = () => { throw new Error('bloqueado') }
    expect(() => repositorio.guardar([ana])).toThrow('No se puede comprobar')
    expect(storage.valor).toBeNull()
  })
})
