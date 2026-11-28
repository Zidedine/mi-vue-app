export interface Usuario {
  dni: string
  nombre: string
  apellido1: string
  apellido2: string
}

export type ErroresUsuario = Partial<Record<keyof Usuario, string>>

export const STORAGE_KEY = 'usuarios-crud:v1'
export const camposUsuario = ['dni', 'nombre', 'apellido1', 'apellido2'] as const

export function normalizarUsuario(usuario: Usuario): Usuario {
  return {
    dni: usuario.dni.trim().toUpperCase(),
    nombre: usuario.nombre.trim(),
    apellido1: usuario.apellido1.trim(),
    apellido2: usuario.apellido2.trim(),
  }
}

export function validarUsuario(
  entrada: Usuario,
  usuarios: readonly Usuario[],
  dniOriginal?: string,
): ErroresUsuario {
  const usuario = normalizarUsuario(entrada)
  const errores: ErroresUsuario = {}
  for (const campo of camposUsuario) {
    if (campo !== 'apellido2' && !usuario[campo]) {
      errores[campo] = 'Este campo es obligatorio.'
    } else if (usuario[campo].length > (campo === 'dni' ? 20 : 100)) {
      errores[campo] = `Máximo ${campo === 'dni' ? 20 : 100} caracteres.`
    }
  }
  if (usuarios.some((otro) => otro.dni !== dniOriginal && otro.dni === usuario.dni)) {
    errores.dni = 'Ya existe un usuario con este DNI.'
  }
  return errores
}

function esUsuario(valor: unknown): valor is Usuario {
  return typeof valor === 'object' && valor !== null
    && 'dni' in valor && typeof valor.dni === 'string'
    && 'nombre' in valor && typeof valor.nombre === 'string'
    && 'apellido1' in valor && typeof valor.apellido1 === 'string'
    && 'apellido2' in valor && typeof valor.apellido2 === 'string'
    && Object.keys(valor).length === camposUsuario.length
}

function validarLista(valor: unknown): Usuario[] {
  if (!Array.isArray(valor)) throw new Error('Los datos guardados no son una lista de usuarios.')
  const usuarios: Usuario[] = []
  for (const entrada of valor) {
    if (!esUsuario(entrada)) throw new Error('Hay un usuario guardado con formato incorrecto.')
    const usuario = normalizarUsuario(entrada)
    if (Object.keys(validarUsuario(usuario, usuarios)).length) {
      throw new Error('Los datos guardados contienen campos inválidos o DNI duplicados.')
    }
    usuarios.push(usuario)
  }
  return usuarios
}

export class ConflictoAlmacenamiento extends Error {
  constructor() {
    super('Los datos cambiaron en otra pestaña. Recarga antes de continuar.')
  }
}

export class RepositorioUsuarios {
  private valorLeido: string | null = null
  private cargado = false
  private readonly storage: Pick<Storage, 'getItem' | 'setItem'>

  constructor(storage: Pick<Storage, 'getItem' | 'setItem'>) {
    this.storage = storage
  }

  cargar(): Usuario[] {
    this.cargado = false
    let valor: string | null
    try {
      valor = this.storage.getItem(STORAGE_KEY)
    } catch {
      throw new Error('No se puede leer el almacenamiento del navegador. Revisa sus permisos.')
    }
    let datos: unknown = []
    if (valor !== null) {
      try {
        datos = JSON.parse(valor)
      } catch {
        throw new Error('Los datos guardados están corruptos. No se han sobrescrito.')
      }
    }
    const usuarios = validarLista(datos)
    this.valorLeido = valor
    this.cargado = true
    return usuarios
  }

  guardar(usuarios: readonly Usuario[]): Usuario[] {
    if (!this.cargado) throw new Error('No se han podido cargar los datos. Recarga antes de guardar.')
    const datos = validarLista(usuarios)
    let valorActual: string | null
    try {
      valorActual = this.storage.getItem(STORAGE_KEY)
    } catch {
      throw new Error('No se puede comprobar el almacenamiento. No se han guardado cambios.')
    }
    if (valorActual !== this.valorLeido) throw new ConflictoAlmacenamiento()
    const serializado = JSON.stringify(datos)
    try {
      this.storage.setItem(STORAGE_KEY, serializado)
    } catch {
      throw new Error('No se pudo guardar. El almacenamiento está lleno o bloqueado. No se han aplicado cambios.')
    }
    this.valorLeido = serializado
    return datos
  }
}
