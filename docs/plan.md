# Plan tecnico

1. Crear proyecto Vite con Vue 3 y TypeScript.
2. Separar reglas y persistencia en un modulo sin dependencia de Vue.
3. Usar una clave versionada `usuarios-crud:v1` y validar al leer.
4. Guardar primero en localStorage; actualizar UI solo si la escritura funciona.
5. Comparar el valor almacenado con el ultimo leido antes de cada escritura.
6. Construir lista, formulario y detalle en componentes Vue, sin router ni Pinia:
   una sola pantalla no los necesita.
7. Usar CSS propio, acentos violetas con contraste de texto minimo 4.5:1,
   controles nativos y confirmacion de borrado.
8. Probar reglas/persistencia con Vitest y flujos de pantalla en navegador.
9. Ejecutar type-check y build de produccion.

## Consumo de tokens

- Caveman: respuestas cortas; especificacion y cambios precisos.
- RTK significa Rust Token Killer, no Redux Toolkit.
- Usar RTK explicitamente para comandos compatibles cuando este disponible.
  No asumir que un hook de Claude funciona en Copilot SDK.
- RTK filtra salida CLI; no comprime lecturas de archivos ni garantiza un
  porcentaje de ahorro. No ocultar errores para reducir salida.
- Lecturas acotadas y pruebas enfocadas, sin exploraciones o agentes innecesarios.

## Verificacion

La especificacion es la fuente de verdad. Cada cambio de comportamiento debe
actualizarla y tener una prueba o comprobacion de aceptacion correspondiente.
