# Directorio de usuarios

CRUD Vue 3 + TypeScript + Vite. Una pantalla con alta, listado, detalle,
edicion y borrado confirmado. Sin backend ni base de datos real.

## Ejecutar

Usar Node.js 22 (22.13+), 24 o 26+ (requisitos conjuntos de Vite, Vitest y jsdom).
En PowerShell se puede usar `npm.cmd` si la politica bloquea `npm.ps1`.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abrir la URL que indique Vite. Detener con Ctrl+C.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

`build` incluye comprobacion TypeScript. `test:watch` ejecuta Vitest en modo watch.

## SDD

1. [Especificacion y aceptacion](docs/especificacion.md).
2. [Plan tecnico](docs/plan.md).
3. [Tareas y verificacion](docs/tareas.md).
4. Implementacion y pruebas.

Antes de ampliar funciones, actualizar especificacion, plan y pruebas.

## Datos y limites

- Clave localStorage: `usuarios-crud:v1`.
- Datos por navegador y origen (host y puerto). Cambiar de puerto puede mostrar
  un directorio distinto. No hay sincronizacion ni copia de seguridad.
- DNI unico, editable y normalizado; no se comprueba la letra de control.
- Nombre y primer apellido obligatorios; segundo apellido opcional.
- Fallos de lectura o datos corruptos bloquean escrituras sin borrar datos.
  Inspeccionar/exportar la clave en las herramientas del navegador antes de
  corregirla; recargar despues. Borrarla elimina el directorio.
- Fallos de escritura conservan lista y borrador para reintentar.
- Se detectan cambios externos antes de guardar; recargar para leerlos.
  No es una base de datos transaccional: dos escrituras exactamente simultaneas
  no tienen garantia atomica.
- localStorage no cifra ni protege datos frente a scripts del mismo origen.
  Usar datos ficticios. Para uso real: API, autorizacion, validacion servidor y
  almacenamiento con proteccion adecuada.

## Caveman y RTK

Respuestas cortas, lecturas enfocadas y pruebas pequeñas. RTK filtra comandos,
no todo el contexto del asistente.

Instalacion opcional Windows desde el proyecto oficial:

```powershell
winget install --id rtk-ai.rtk --exact --source winget
rtk --version
rtk --help
rtk npm run test
rtk npm run build
rtk gain
```

Reabrir terminal si no reconoce el PATH. Usar filtros compatibles explicitamente;
no ejecutar `rtk init -g` para este proyecto. Sus hooks de otros asistentes no
configuran automaticamente Copilot SDK.

Referencia: https://github.com/rtk-ai/rtk

## Verificacion realizada

- 27 pruebas de reglas, almacenamiento y componentes con Vitest, jsdom y Vue.
- TypeScript y build de produccion correctos.
- Alta, detalle, edicion, recarga y borrado/cancelacion comprobados en navegador.
- Formulario movil comprobado a 390 px sin desbordamiento de la pagina.
- `npm audit`: sin vulnerabilidades conocidas en el momento de la comprobacion.
- RTK instalado y usado explicitamente; telemetria deshabilitada.
