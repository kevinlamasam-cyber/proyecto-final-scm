# Indicadores DORA — SCM Task Manager

## 1. Objetivo

Evaluar el desempeño del proceso de entrega de software mediante indicadores DORA, utilizando registros de integración, despliegue y recuperación obtenidos durante el proyecto.

## 2. Fuentes de información

- Historial de commits y tags de Git.
- Pull Requests integrados.
- GitHub Actions.
- Historial automatizado de despliegues.
- Registro del ejercicio controlado de rollback.
- Manifiestos de artefactos inmutables.

## 3. Deployment Frequency

Se registraron tres versiones diferentes desplegadas exitosamente en producción durante dos fechas calendario UTC.

| Versión | Resultado |
|---|---|
| v0.1.0 | Exitoso |
| v0.2.0 | Exitoso |
| v1.0.0 | Exitoso |

Frecuencia observada: 1,5 nuevas versiones por día calendario UTC.

El rollback y la restauración de una versión previamente desplegada se contabilizan por separado.

## 4. Lead Time for Changes

Se utiliza como aproximación el tiempo transcurrido entre el commit asociado al tag de cada release y su primer despliegue automatizado exitoso registrado en producción.

| Versión | Lead Time aproximado |
|---|---|
| v0.1.0 | 22 h 55 min 44 s |
| v0.2.0 | 41 min 58 s |
| v1.0.0 | 45 min 30 s |

Promedio aproximado: 8 h 7 min 44 s.

Los valores exactos están disponibles en el archivo lead-times-definitivos.json.

## 5. Change Failure Rate

- Nuevas versiones desplegadas exitosamente: 3.
- Cambios desplegados con fallos observados que requirieron remediación: 0.
- Change Failure Rate observado: 0 %.

El intento inicial de promoción de v0.1.0 fue bloqueado antes de modificar producción. Por tanto, no constituye un fallo de un cambio desplegado.

El rollback de v0.2.0 fue un ejercicio controlado y no una respuesta a un incidente real.

## 6. Tiempo de recuperación

No se registraron incidentes reales de producción que permitan calcular un tiempo medio de recuperación representativo.

Se realizó un ejercicio controlado de rollback:

- Ambiente: production.
- Versión inicial: v0.2.0.
- Versión recuperada: v0.1.0.
- Tiempo total medido del ejercicio: 94,19 segundos.
- Duración de la operación automatizada: 15,64 segundos.
- Smoke tests: exitosos.
- Persistencia de datos: verificada.
- Integridad de artefactos: verificada.

Estos resultados corresponden a una simulación y no representan un MTTR real.

## 7. Historial de operaciones

| Operación | Ambiente | Versión | Resultado | Duración |
|---|---|---|---|---:|
| Deploy | production | v0.1.0 | Bloqueado | 0,05 s |
| Deploy | staging | v0.1.0 | Exitoso | 5,37 s |
| Deploy | production | v0.1.0 | Exitoso | 5,43 s |
| Deploy | staging | v0.2.0 | Exitoso | 14,65 s |
| Deploy | production | v0.2.0 | Exitoso | 12,50 s |
| Rollback | production | v0.1.0 | Exitoso | 15,64 s |
| Deploy | production | v0.2.0 | Exitoso | 16,32 s |
| Deploy | staging | v1.0.0 | Exitoso | 12,87 s |
| Deploy | production | v1.0.0 | Exitoso | 12,61 s |

## 8. Resumen

| Indicador | Resultado |
|---|---|
| Deployment Frequency | 1,5 nuevas versiones/día UTC |
| Lead Time promedio | Aproximadamente 8 h 7 min 44 s |
| Change Failure Rate | 0 % observado |
| Tiempo de recuperación real | No disponible |
| Recuperación en ejercicio controlado | 94,19 s |

## 9. Limitaciones

- Periodo de observación reducido.
- Proyecto académico ejecutado en infraestructura local.
- Muestra de tres releases.
- Lead Time calculado mediante una aproximación basada en commits de release.
- El primer despliegue manual de v0.1.0 no está incluido en el historial automatizado.
- Ausencia de incidentes reales de producción para calcular tiempos de recuperación.
- Los resultados no permiten establecer una clasificación DORA representativa de una organización.

## 10. Evidencias

- evidence/15-promocion-rollback/rollback-drill.json
- evidence/17-despliegue-final/historial-definitivo-despliegues.jsonl
- evidence/18-cierre-final/lead-times-definitivos.json

## 11. Conclusión

El proyecto demuestra un proceso reproducible de integración, publicación, promoción y recuperación de software mediante prácticas de gestión de configuración, automatización y trazabilidad.