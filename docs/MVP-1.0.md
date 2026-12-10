# Rubrica — MVP 1.0

Gestión de contactos y listas. Identidad visual aplicada (Paper/Ink/Graphite,
violeta `#8170a8` solo en acciones primarias, Geist Sans + Instrument Serif).

## Rutas creadas

| Ruta | Qué hace |
|---|---|
| `/` | Landing con accesos a contactos, listas y búsqueda |
| `/contactos` | Listado con búsqueda (nombre/correo/empresa), filtro de favoritos, favorito, editar y eliminar |
| `/contactos/nuevo` | Alta de contacto (formulario compartido) |
| `/contactos/[id]` | Detalle: datos, notas, favorito, pertenencia a listas, editar/eliminar |
| `/contactos/[id]/editar` | Edición con el mismo formulario |
| `/listas` | Listado de listas + crear lista (nombre/descripción) |
| `/listas/[id]` | Detalle: miembros actuales, quitar, buscar y agregar contactos |
| `/acceso` | Acceso local del MVP (nombre/correo en este navegador, sin backend) |
| `/exportar-datos` | Descarga JSON completo y CSV de contactos |
| `/eliminar-cuenta` | Borrado local con confirmación escribiendo ELIMINAR |
| `/privacidad` · `/terminos` | Páginas legales base del MVP |

## Datos

- Seed inicial: 5 contactos y 3 listas (Trabajo, Favoritos, Familia).
- Persistencia local en `localStorage` (`rubrica-mvp-v1`), sin servidor.
- Capa de datos: `lib/data.ts` (tipos + seed) y `lib/store.tsx` (contexto con
  alta/edición/borrado, favoritos y membresías). Cambiarla por backend después
  no debería tocar las páginas.

## Verificación

- `npm run lint -- --max-warnings=0` → 0 problemas.
- `npm run build` → 15 rutas generadas OK.

## Próximos pasos sugeridos

1. Backend + autenticación real (reemplazar el acceso local y el localStorage).
2. Importar/exportar vCard junto al CSV/JSON actual.
3. Compartir listas y permisos por usuario.
