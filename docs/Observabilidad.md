# Observabilidad del sistema

## 1. Información general

- Proyecto: SCM Task Manager.
- Versión: v0.2.0.
- Ticket asociado: SCM-009.
- Componentes: React, Node.js, PostgreSQL y Docker.

## 2. Objetivo

Implementar mecanismos de observabilidad que permitan verificar la disponibilidad, el comportamiento y el rendimiento de la aplicación, facilitando el diagnóstico de incidentes y la validación de despliegues.

## 3. Health Check

Endpoint: `GET /health`

Permite verificar:

- Disponibilidad del backend.
- Versión de la aplicación.
- Ambiente de ejecución.
- Estado de la conexión con PostgreSQL.

El endpoint devuelve HTTP 200 cuando el servicio está operativo y HTTP 503 cuando falla la comprobación de la base de datos.

## 4. Métricas HTTP

Endpoint: `GET /metrics`

| Métrica | Descripción |
|---|---|
| requestsTotal | Total de solicitudes HTTP finalizadas |
| errorsTotal | Total de respuestas HTTP 5xx |
| clientErrorsTotal | Total de respuestas HTTP 4xx |
| averageResponseTimeMs | Tiempo promedio de respuesta en milisegundos |
| errorRatePercent | Porcentaje de respuestas HTTP 5xx |
| uptimeSeconds | Tiempo de ejecución del módulo de métricas |

Las solicitudes de health check y métricas también se contabilizan cuando finalizan.

## 5. Logs estructurados

El backend genera registros HTTP en formato JSON con los siguientes atributos:

- timestamp
- level
- event
- service
- method
- path
- statusCode
- durationMs

Se registra el patrón de la ruta en lugar de la ruta literal para reducir la exposición de datos.

Las solicitudes a `/health` y `/metrics` se excluyen de los logs HTTP habituales para reducir el ruido operativo.

## 6. Consultas operativas

### Desarrollo

```powershell
Invoke-RestMethod http://localhost:8080/health

Invoke-RestMethod http://localhost:8080/metrics

docker compose logs --tail=30 api
```

### Staging

```powershell
Invoke-RestMethod http://localhost:8081/health

docker compose -p scm-staging --env-file deploy/.env.staging -f deploy/compose.yml logs --tail=30 api
```

### Producción

```powershell
Invoke-RestMethod http://localhost:8082/health

docker compose -p scm-production --env-file deploy/.env.production -f deploy/compose.yml logs --tail=30 api
```

Las métricas estarán disponibles en staging y producción después de promover v0.2.0.

## 7. Validación automatizada

La versión v0.2.0 cuenta con:

- 12 pruebas automatizadas del backend.
- 13 pruebas automatizadas del frontend.
- 25 pruebas automatizadas en total.

Las nuevas pruebas del backend verifican la disponibilidad del endpoint de métricas, el conteo de solicitudes, los errores HTTP del cliente y los indicadores de rendimiento.

## 8. Limitaciones

- Las métricas se almacenan en memoria.
- Los contadores se reinician al reiniciar el backend.
- No existe almacenamiento histórico centralizado de métricas.
- No existen alertas automáticas.
- Los ambientes se ejecutan localmente mediante Docker Compose.
- Las métricas HTTP no sustituyen los indicadores DORA.

## 9. Evidencias

Las evidencias de implementación y validación se encuentran en:

`evidence/14-release-v020/`

## 10. Conclusión

La observabilidad incorporada permite verificar el estado operativo del sistema, consultar indicadores HTTP y diagnosticar problemas mediante registros estructurados, fortaleciendo el proceso de gestión de configuración, despliegue y recuperación.