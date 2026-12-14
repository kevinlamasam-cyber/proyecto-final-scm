# Postmortem — Ejercicio controlado de rollback

## 1. Identificación

- Identificador: PM-001.
- Ticket relacionado: SCM-009.
- Fecha: 13 de diciembre de 2026.
- Ambiente: production local.
- Clasificación: ejercicio preventivo de recuperación.
- Estado: completado.
- Incidente real: no.

## 2. Resumen ejecutivo

Se ejecutó un ejercicio controlado de rollback desde la release v0.2.0 hacia v0.1.0 para verificar la capacidad de recuperación del sistema mediante artefactos inmutables almacenados en GitHub Container Registry.

El ejercicio concluyó satisfactoriamente, verificando la disponibilidad del servicio, los digests originales y la persistencia de los datos. Posteriormente se restauró producción a v0.2.0.

## 3. Objetivos

- Validar el procedimiento de rollback.
- Recuperar una versión previamente publicada.
- Verificar la integridad de los artefactos.
- Comprobar la persistencia de los datos.
- Medir los tiempos de recuperación.
- Verificar el aislamiento entre ambientes.

## 4. Línea temporal UTC

| Hora | Evento |
|---|---|
| 21:51:14 | Promoción exitosa de v0.2.0 a producción. |
| 21:59:55 | Inicio registrado del ejercicio de rollback. |
| 22:00:02 | Inicio de ejecución automatizada. |
| 22:00:18 | Finalización exitosa del rollback automatizado. |
| 22:01:29 | Finalización registrada del ejercicio. |
| 22:16:54 | Inicio de restauración a v0.2.0. |
| 22:17:11 | Restauración exitosa de producción. |

## 5. Causa y contexto

No existió una falla real que originara el rollback.

El procedimiento fue ejecutado deliberadamente para validar la estrategia de recuperación y demostrar el cumplimiento de los controles de gestión de configuración del software.

## 6. Impacto observado

- Producción recuperó temporalmente la versión v0.1.0.
- Las funcionalidades introducidas en v0.2.0 dejaron de estar disponibles temporalmente en producción.
- Desarrollo y staging permanecieron en v0.2.0.
- No se detectó pérdida de datos en las comparaciones realizadas.
- No se midió la indisponibilidad exacta durante el reemplazo de contenedores.

## 7. Recuperación

Se utilizó el script scripts/rollback.ps1, que seleccionó el manifiesto anterior y ejecutó el procedimiento de despliegue mediante referencias SHA-256.

Las verificaciones posteriores incluyeron:

- Health check.
- Smoke tests.
- Versión de aplicación.
- Integridad de digests.
- Persistencia de datos.
- Estado de los ambientes.

## 8. Resultados

| Métrica | Resultado |
|---|---|
| Versión de origen | v0.2.0 |
| Versión recuperada | v0.1.0 |
| Tiempo automatizado | 15.64 segundos |
| Tiempo total del ejercicio | 94.19 segundos |
| Digests originales | Verificados |
| Persistencia | Verificada |
| Smoke tests | Exitosos |
| Restauración final | v0.2.0 |
| Resultado | Success |

## 9. Hallazgos

### 9.1. Confirmación de rollback

El script requiere una confirmación explícita mediante YES. Una entrada distinta fue rechazada correctamente, evitando una ejecución no confirmada.

### 9.2. Registro de evidencias

El archivo consolidado del ejercicio no fue generado inicialmente. Fue recuperado posteriormente utilizando las variables originales de PowerShell y el historial automatizado, sin modificar los tiempos registrados.

### 9.3. Compatibilidad de base de datos

Las versiones v0.1.0 y v0.2.0 utilizaron un esquema compatible, permitiendo recuperar la aplicación sin ejecutar migraciones destructivas.

## 10. Acciones de mejora

| Acción | Prioridad | Estado |
|---|---|---|
| Automatizar la generación del registro completo del ejercicio | Media | Propuesta |
| Documentar la confirmación exacta YES | Baja | Documentada |
| Incorporar pruebas del contrato de configuración | Alta | SCM-010 |
| Implementar monitoreo continuo de disponibilidad | Media | Propuesta |
| Incorporar bloqueo de despliegues concurrentes | Media | Propuesta |

## 11. Evidencias

- evidence/15-promocion-rollback/
- evidence/15-promocion-rollback/rollback-drill.json
- evidence/15-promocion-rollback/production-antes.json
- evidence/15-promocion-rollback/production-post-rollback.json
- deploy/manifests/v0.1.0.json
- deploy/manifests/v0.2.0.json

## 12. Conclusión

El ejercicio permitió verificar la capacidad de recuperación mediante artefactos inmutables y procedimientos reproducibles.

La recuperación fue exitosa y no se detectó pérdida de datos. Las mejoras identificadas permitirán fortalecer la automatización, observabilidad y documentación de futuros despliegues.