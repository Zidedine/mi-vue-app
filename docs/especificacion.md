# Especificacion: CRUD de usuarios

## Alcance

Aplicacion Vue 3 + TypeScript en una sola pantalla. Los datos se guardan en
localStorage del navegador. No hay API, base de datos real, autenticacion ni
sincronizacion entre dispositivos. Usar datos ficticios, no datos personales reales.

## Modelo

Un usuario contiene exactamente `dni`, `nombre`, `apellido1` y `apellido2`.

- DNI obligatorio, unico, convertido a mayusculas y sin espacios exteriores.
- DNI: hasta 20 caracteres. Se admite DNI/NIE u otro identificador; no se valida
  la letra de control de un DNI espanol.
- Nombre y primer apellido obligatorios: hasta 100 caracteres.
- Segundo apellido opcional: hasta 100 caracteres.
- Todos los campos se recortan antes de guardar.
- El DNI tambien se puede editar; la unicidad se comprueba excluyendo el
  usuario original.

## Flujos

1. Listar usuarios; mostrar estado vacio y numero total.
2. Crear usuario mediante formulario con etiquetas y errores visibles.
3. Ver detalle, incluidos los campos opcionales sin valor.
4. Editar cualquier campo sin modificar otros usuarios.
5. Eliminar solo tras confirmacion explicita; cancelar no cambia los datos.
6. Recargar conserva los cambios. Cancelar creacion/edicion descarta el borrador.

## Persistencia y errores

- Primera visita sin clave: lista vacia, sin datos de ejemplo automaticos.
- Validar estructura, tipos, limites y unicidad de los datos almacenados.
- Datos corruptos o acceso bloqueado: error visible, sin sobrescribir ni sustituir
  silenciosamente los datos. Deshabilitar escrituras hasta resolver el problema
  y recargar.
- Escritura fallida: conservar lista y borrador, mostrar error.
- Detectar modificaciones externas de la clave antes de escribir para evitar
  sobrescribir cambios de otra pestaña; solicitar recarga.
- No insertar contenido del usuario como HTML.

## Criterios de aceptacion

- Crear, listar, ver detalle, editar y eliminar funcionan.
- Campos obligatorios y DNI duplicado impiden guardar y explican el error.
- Un DNI equivalente tras normalizacion tambien se considera duplicado.
- Cambiar DNI mantiene el resto de usuarios; duplicarlo queda bloqueado.
- Recarga y cancelacion respetan la persistencia y el borrador.
- Fallos de almacenamiento nunca aparentan un guardado correcto.
- Uso mediante teclado; formulario etiquetado, foco al abrir y avisos accesibles.
- Interfaz adaptable a movil.
- Acentos violetas en botones principales, marca, insignia local, encabezados,
  avisos de exito e icono de lista vacia. Errores y borrado mantienen el rojo.
  Contraste de texto en estos acentos de al menos 4.5:1.
- Pruebas automatizadas de reglas y persistencia; comprobacion de los flujos UI.

## Fuera de alcance

Busqueda, paginacion, permisos, backend, validacion legal de DNI, cifrado y
edicion concurrente avanzada.
