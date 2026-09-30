---
name: finzly-hexagonal
description: Receta para crear o modificar un módulo del backend de Finzly siguiendo arquitectura hexagonal (domain, port, application, adapter, entity, DTO, controller, routes). Úsala siempre que se agregue una entidad nueva (cuentas, metas, deudas, presupuestos, pagos programados...), un endpoint nuevo o se adapte un módulo existente al esquema de BD.
---

# Crear o modificar un módulo en Finzly

## Paso 0 — Leer antes de escribir
1. Lee `docs/db/finzly_schema_v2.sql`: la tabla del módulo, sus CHECKs, FKs y la vista relacionada.
2. Lee el módulo de referencia completo (hoy: `Category`) en todas sus capas y copia su estilo
   exacto: forma de exportar, inyección de dependencias, manejo de errores, respuestas HTTP.
   Si el módulo de referencia viola alguna regla de CLAUDE.md, sigue CLAUDE.md y avisa.

## Paso 1 — Domain (`src/domain/`)
- `<Modulo>.ts`: interface/tipo del dominio con nombres legibles (`monto`, `fecha`), NO los de la
  columna (`tra_monto`). Tipos union para estados: `type EstadoMeta = 'en_progreso' | 'pausada' | ...`
  (deben coincidir exactamente con el CHECK de la BD).
- `<Modulo>Port.ts`: interface del repositorio. Todos los métodos reciben `usuarioId`:
  `findById(id, usuarioId)`, `findAll(usuarioId, filtros)`, `create(data)`, `update(id, usuarioId, cambios)`,
  `delete(id, usuarioId)`.
- Sin imports externos.

## Paso 2 — Application (`src/application/<Modulo>Application.ts`)
- Recibe el Port por constructor.
- Aquí viven las reglas de negocio que la BD no puede expresar. Ejemplos:
  - No retirar de una meta más de lo ahorrado.
  - Marcar meta como `completada` (con `fecha_completada`) cuando el usuario lo confirme.
  - Pago de deuda: crear la transacción de gasto y el `pago_deuda` juntos.
  - No usar una cuenta o categoría archivada en transacciones nuevas.
- Lanza errores de dominio tipados (ej. `NotFoundError`, `ReglaNegocioError`), no errores HTTP.

## Paso 3 — Infraestructura
- `entities/<Modulo>Entity.ts`: mapea la tabla real con `@Entity({ schema: 'finzly', name: '<tabla>' })`
  y `@Column({ name: '<prefijo>_<col>' })`. Columnas `numeric` como `string` en TS.
- `adapter/<Modulo>Adapter.ts`: implementa el Port. Mapea Entity ↔ Dominio en funciones `toDomain` / `toEntity`.
  TODA query incluye `usuario_id` en el WHERE.
- Lecturas calculadas (saldos, progreso, estadísticas): consultar la vista correspondiente, no recalcular en TS.
- `dtos/<Modulos>/<modulo>.dto.ts`: validación de entrada (create y update separados). El DTO nunca
  acepta `usuario_id`.
- `controller/<Modulo>Controller.ts`: toma `usuarioId` de `req` (lo pone authMiddleware), valida, llama
  al caso de uso, mapea errores de dominio → HTTP (NotFound → 404, ReglaNegocio → 422, validación → 400).
- `routes/<Modulo>Routes.ts`: rutas REST en plural (`/cuentas`, `/metas/:id/aportes`), todas detrás de authMiddleware.
- Registrar las rutas y el wiring de dependencias donde lo hacen los módulos existentes.

## Paso 4 — Verificar
- `npm run build` sin errores.
- Tests del caso de uso con un Port falso (in-memory), al menos: caso feliz, recurso de otro usuario → NotFound,
  y cada regla de negocio.
- Revisa la checklist:
  - [ ] domain sin imports externos
  - [ ] usuario_id sale del token y está en todas las queries
  - [ ] estados/tipos coinciden con los CHECK de la BD
  - [ ] dinero manejado según la skill `finzly-dinero`
