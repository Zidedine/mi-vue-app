# Proyecto

- Responder en espanol, estilo caveman: breve, sin relleno.
- SDD: consultar `docs/especificacion.md` y `docs/plan.md`. Actualizar requisitos
  y pruebas antes de introducir cambios de comportamiento.
- Vue 3, TypeScript, componentes con `script setup`, CSS propio.
- Persistencia local: `src/usuarios.ts`. No duplicar sus reglas en componentes.
- No sobrescribir datos tras errores de almacenamiento. Mostrar errores al usuario.
- Usar solo datos ficticios; no incluir datos personales ni secretos.
- Cambios precisos; evitar dependencias y abstracciones innecesarias.

# Tokens y verificacion

- Leer solo archivos/rangos relevantes. No explorar `node_modules` ni `dist`
  salvo un fallo concreto.
- Preferir herramientas de archivos nativas; RTK para salida CLI compatible.
- PowerShell: `rtk npm run test`, `rtk npm run build`, `rtk gain`.
- Si RTK no esta disponible, usar `npm.cmd`; no instalar ni configurar hooks
  globales sin confirmacion.
- No filtrar ni ocultar fallos; consultar salida completa cuando haga falta.
- Validar con pruebas y build. No afirmar resultados sin ejecutarlos.
