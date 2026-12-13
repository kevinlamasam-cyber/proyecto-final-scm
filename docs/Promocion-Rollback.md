# Política de promoción y rollback

## Objetivo

Garantizar que los artefactos desplegados en producción correspondan a los previamente validados en staging.

## Principios

- Build once, deploy many.
- Artefactos identificados por digest SHA-256.
- Versionado semántico.
- Trazabilidad entre código fuente, release y despliegue.
- Configuración externa.
- Separación de ambientes.

## Flujo de promoción

1. Integrar cambios mediante Pull Request.
2. Validar los pipelines de integración continua.
3. Crear una etiqueta de versión.
4. Publicar artefactos en GHCR.
5. Generar el manifiesto de artefactos.
6. Publicar la release.
7. Desplegar en staging.
8. Ejecutar smoke tests.
9. Verificar los digests.
10. Promover a producción.
11. Validar el funcionamiento.
12. Registrar el resultado.

## Criterios de bloqueo

La promoción debe detenerse cuando:

- El manifiesto no existe.
- El commit no corresponde a la etiqueta.
- Los digests presentan un formato inválido.
- La versión no ha sido validada en staging.
- Los artefactos desplegados en staging no coinciden.
- Los smoke tests presentan errores.
- Existen conflictos de configuración.

## Estrategia de rollback

La recuperación utiliza los artefactos de una release anterior, sin reconstrucción de imágenes.

Los manifiestos de estado se conservan en:

- `deploy/history/staging-current.json`
- `deploy/history/staging-previous.json`
- `deploy/history/production-current.json`
- `deploy/history/production-previous.json`

El operador debe comprobar la versión objetivo y la compatibilidad de la base de datos antes de confirmar la recuperación.

## Compatibilidad de migraciones

Se priorizan cambios de esquema compatibles con las versiones anteriores.

Las migraciones destructivas requieren respaldo, planificación y un procedimiento específico de recuperación.

## Evidencias

- Smoke tests exitosos.
- Bloqueo de promoción no autorizada por el estado de staging.
- Despliegue automatizado.
- Coincidencia de digests.
- Historial de operaciones.
- Persistencia de datos.
- Validación del rollback entre versiones, pendiente de una segunda release.

## Limitaciones

La promoción se automatiza mediante scripts PowerShell ejecutados por el operador.

No constituye un pipeline CD remoto con aprobaciones independientes. El control de promoción se basa en el estado local y en las verificaciones de los artefactos desplegados.