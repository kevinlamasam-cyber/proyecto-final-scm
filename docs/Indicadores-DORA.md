# Indicadores DORA — SCM Task Manager

## 1. Objetivo

Evaluar el desempeño del proceso de entrega de software mediante indicadores DORA, utilizando registros verificables del repositorio Git y del historial automatizado de despliegues.

## 2. Alcance

- Proyecto: SCM Task Manager.
- Ambiente evaluado: production local.
- Releases evaluadas: v0.1.0 y v0.2.0.
- Fecha de corte: 13 de diciembre de 2026.
- Zona horaria de los registros: UTC.
- Estado del informe: provisional, pendiente de incorporar v1.0.0.

## 3. Fuentes de información

- Historial de commits y tags de Git.
- Manifiestos de artefactos versionados.
- Historial automatizado de despliegues.
- Resultados de smoke tests.
- Registro del ejercicio controlado de rollback.
- Evidencias de promoción y persistencia.

## 4. Historial de operaciones

| Operación | Versión | Duración (s) | Resultado |
|---|---|---:|---|
| Despliegue bloqueado | v0.1.0 | 0.05 | Failed |
| Despliegue automatizado | v0.1.0 | 5.43 | Success |
| Promoción | v0.2.0 | 12.50 | Success |
| Rollback controlado | v0.1.0 | 15.64 | Success |
| Restauración | v0.2.0 | 16.32 | Success |

El primer intento fue bloqueado por el mecanismo de control de promoción antes de desplegar cambios.

## 5. Deployment Frequency

Se contabilizan las primeras entregas exitosas registradas de versiones distintas en producción.

- Versiones distintas: 2.
- Días UTC observados: 1.
- Resultado: 2 versiones por día UTC observado.

Los rollbacks y las restauraciones de versiones existentes se registran como operaciones independientes.

## 6. Lead Time for Changes

Se utiliza como aproximación el intervalo entre el commit de integración de la release y su primer despliegue automatizado exitoso registrado en producción.

| Release | Commit de integración UTC | Despliegue exitoso UTC | Lead Time aproximado |
|---|---|---|---|
| v0.1.0 | 2026-12-12 02:48:25 | 2026-12-13 01:44:08 | 20 h 55 min 44 s |
| v0.2.0 | 2026-12-13 21:09:16 | 2026-12-13 21:51:14 | 41 min 58 s |

Promedio aproximado: 10 horas, 48 minutos y 51 segundos.

Esta medición no incluye necesariamente todo el tiempo de desarrollo anterior al commit de integración. Tampoco representa el primer despliegue manual si este ocurrió antes del registro automatizado.

## 7. Change Failure Rate

Fórmula: cambios desplegados que requieren remediación por fallos / total de cambios desplegados × 100.

- Cambios desplegados evaluados: 2.
- Cambios fallidos identificados: 0.
- Resultado provisional: 0 %.

Se excluye el intento bloqueado antes del despliegue y el ejercicio planificado de rollback.

## 8. Failed Deployment Recovery Time

Resultado: N/A.

No se identificaron incidentes reales de producción que requirieran recuperación durante el periodo observado.

Como ejercicio complementario de recuperación se registraron:

- Tiempo automatizado de rollback: 15.64 segundos.
- Tiempo total del ejercicio: 94.19 segundos.
- Versión recuperada: v0.1.0.
- Smoke tests: exitosos.
- Digests originales: verificados.
- Persistencia: verificada.

Estos tiempos corresponden a un simulacro controlado y no representan una medición de recuperación de incidentes reales.

## 9. Resumen de indicadores

| Indicador | Resultado provisional |
|---|---|
| Deployment Frequency | 2 versiones por día UTC observado |
| Lead Time for Changes | 10 h 48 min 51 s |
| Change Failure Rate | 0 % |
| Failed Deployment Recovery Time | N/A |
| Rollback automatizado | 15.64 s |
| Ejercicio completo | 94.19 s |

## 10. Limitaciones

- Periodo de observación reducido.
- Muestra de dos releases.
- Ambiente de producción simulado localmente.
- Lead Time basado en commits de integración.
- Ausencia de incidentes reales registrados.
- No se establecen conclusiones de rendimiento organizacional a largo plazo.

## 11. Evidencias

- evidence/13-deployment/
- evidence/14-release-v020/
- evidence/15-promocion-rollback/
- evidence/15-promocion-rollback/rollback-drill.json
- evidence/16-release-v100/lead-times.json

## 12. Conclusión

Los registros disponibles demuestran la ejecución de un proceso de entrega controlado, con trazabilidad de artefactos, validación automatizada, promoción entre ambientes y recuperación mediante versiones previamente publicadas.

Los indicadores serán actualizados después del despliegue de v1.0.0.