# Índice de evidencias — SCM Task Manager

## Organización

| Directorio | Contenido |
|---|---|
| 00-entorno | Instalación y configuración de herramientas |
| 01-repositorio | Repositorio y protección de ramas |
| 02-tickets | Gestión y seguimiento de tickets |
| 03-pull-requests | Commits, revisiones e integraciones |
| 04-backend | Implementación y pruebas del backend |
| 05-pipelines | Ejecuciones de integración continua |
| 06-database | PostgreSQL, migraciones y persistencia |
| 07-frontend | Implementación y pruebas del frontend |
| 08-docker | Dockerización e integración |
| 09-configuracion | Contrato y validación de configuración |
| 10-registry | Registro e integridad de artefactos |
| 11-releases | Publicación de releases oficiales |
| 12-environments | Configuración y aislamiento de ambientes |
| 13-deployment | Automatización de despliegues |
| 14-release-v020 | Mejoras funcionales y observabilidad |
| 15-promocion-rollback | Promoción, recuperación y persistencia |
| 16-release-v100 | Calidad y publicación de la release final |
| 17-despliegue-final | Promoción definitiva de v1.0.0 |
| 18-cierre-final | Indicadores, auditoría y cierre |

## Evidencias principales

### Gestión de configuración

- Protección de main.
- Pull Requests y tickets relacionados.
- Catálogo de elementos de configuración.
- Contrato de configuración y ADR.

### Calidad

- Pipelines exitosos.
- 19 pruebas del backend.
- 14 pruebas del frontend.
- Validación de configuración.
- Auditoría de dependencias.

### Entrega

- Releases v0.1.0, v0.2.0 y v1.0.0.
- Manifiestos de artefactos.
- Verificación de digests SHA-256.
- Promoción de staging a producción.

### Recuperación

- Ejercicio controlado de rollback.
- Verificación de persistencia.
- Registro de tiempos.
- Postmortem.

### Observabilidad

- Health checks.
- Métricas HTTP.
- Logs estructurados.
- Indicadores DORA.

## Registros estructurados

Los archivos JSON y JSONL complementan las capturas de pantalla y permiten verificar los datos de despliegue, recuperación y trazabilidad.

Las evidencias corresponden a actividades realizadas durante el proyecto. Las capturas complementarias documentan errores detectados y sus correcciones.