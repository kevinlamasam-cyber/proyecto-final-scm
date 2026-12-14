# SCM Task Manager

**Proyecto Final — Gestión de Configuración del Software**

Versión estable: v1.0.0

## Descripción

SCM Task Manager es una aplicación web de gestión de tareas desarrollada para demostrar la aplicación práctica de procesos de gestión de configuración del software, integración continua, versionado, automatización de despliegues y recuperación.

## Funcionalidades

- Crear, consultar, editar y eliminar tareas.
- Marcar tareas como completadas.
- Buscar tareas por título.
- Filtrar tareas por estado.
- Visualizar indicadores de tareas.
- Persistencia mediante PostgreSQL.
- Monitoreo mediante health checks, métricas HTTP y logs estructurados.

## Tecnologías

| Componente | Tecnología |
|---|---|
| Backend | Node.js y Express |
| Frontend | React y Vite |
| Base de datos | PostgreSQL 16 |
| Migraciones | node-pg-migrate |
| Contenedores | Docker y Docker Compose |
| Servidor web | Nginx |
| Control de versiones | Git y GitHub |
| Integración continua | GitHub Actions |
| Registro de artefactos | GitHub Container Registry |
| Automatización | PowerShell |
| Pruebas | Node Test Runner, Supertest y Vitest |

## Arquitectura

Navegador → Nginx / React → API REST / Express → PostgreSQL.

Los componentes se ejecutan mediante contenedores Docker y utilizan configuración externa al código fuente.

## Requisitos

- Git.
- Node.js 24.
- Docker Desktop con Docker Compose.
- PowerShell.

## Instalación

Clonar el repositorio:

    git clone https://github.com/kevinlamasam-cyber/proyecto-final-scm.git
    cd proyecto-final-scm

Crear el archivo de configuración local:

    Copy-Item .env.example .env

Configurar las credenciales locales y asegurar que DATABASE_URL_DOCKER utilice las mismas credenciales definidas para PostgreSQL.

Levantar la aplicación:

    docker compose up -d --build

Consultar el estado:

    docker compose ps -a

Abrir http://localhost:8080.

## Ambientes

| Ambiente | Dirección | Versión final |
|---|---|---|
| Desarrollo | http://localhost:8080 | v1.0.0 |
| Staging | http://localhost:8081 | v1.0.0 |
| Producción | http://localhost:8082 | v1.0.0 |

Staging y producción utilizan imágenes publicadas en GHCR, referenciadas mediante digests SHA-256.

Los ambientes se ejecutan de forma independiente en infraestructura local. La configuración de staging y producción se describe en docs/Ambientes-Despliegue.md y docs/Runbook.md.

## API REST

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /health | Estado del servicio |
| GET | /metrics | Métricas HTTP |
| GET | /api/tasks | Listar tareas |
| POST | /api/tasks | Crear tarea |
| PUT | /api/tasks/:id | Actualizar tarea |
| DELETE | /api/tasks/:id | Eliminar tarea |

## Gestión de configuración

El proyecto implementa:

- Protección de la rama main.
- Integración mediante Pull Requests.
- Trazabilidad entre tickets, commits y releases.
- Validaciones automáticas de calidad.
- Versionado semántico.
- Catálogo de elementos de configuración.
- Contrato de configuración.
- Gestión de secretos fuera del repositorio.
- Migraciones versionadas.
- Artefactos inmutables.
- Promoción entre ambientes.
- Procedimientos de rollback.
- Registros de decisiones arquitectónicas.

## Calidad del software

| Componente | Pruebas |
|---|---:|
| Backend | 19 |
| Frontend | 14 |
| Total | 33 |

La integración continua ejecuta análisis estático, validación de compilación, pruebas automatizadas y auditoría de dependencias.

## Releases

| Versión | Descripción |
|---|---|
| v0.1.0 | MVP inicial |
| v0.2.0 | Búsqueda, filtros y observabilidad |
| v1.0.0 | Release estable y consolidación de calidad |

Las releases oficiales están disponibles en:

https://github.com/kevinlamasam-cyber/proyecto-final-scm/releases

## Despliegue y promoción

Con los archivos de configuración de cada ambiente preparados:

    .\scripts\deploy.ps1 -Environment staging -Manifest deploy/manifests/v1.0.0.json

    .\scripts\smoke-test.ps1 -Environment staging -Version v1.0.0

    .\scripts\deploy.ps1 -Environment production -Manifest deploy/manifests/v1.0.0.json

    .\scripts\smoke-test.ps1 -Environment production -Version v1.0.0

La promoción utiliza los mismos artefactos validados en staging, sin reconstrucción.

## Rollback

Para recuperar la versión anterior disponible:

    .\scripts\rollback.ps1 -Environment production

El procedimiento requiere confirmación explícita y debe ejecutarse siguiendo el runbook y las verificaciones de compatibilidad de datos.

## Indicadores DORA

- Frecuencia observada: 1,5 nuevas versiones por día calendario UTC.
- Lead Time promedio: aproximadamente 8 horas y 8 minutos.
- Change Failure Rate observado: 0 %.
- Recuperación en ejercicio controlado: 94,19 segundos.
- Tiempo de recuperación de incidentes reales: no disponible.

Consultar docs/Indicadores-DORA.md para conocer la metodología y sus limitaciones.

## Documentación

- docs/Arquitectura.md
- docs/CONVENTIONS.md
- docs/Catalogo-CIs.md
- docs/Contrato-Configuracion.md
- docs/Gestion-Artefactos.md
- docs/Ambientes-Despliegue.md
- docs/Promocion-Rollback.md
- docs/Observabilidad.md
- docs/Runbook.md
- docs/Indicadores-DORA.md
- docs/Postmortem-Rollback.md
- docs/ADR-001-Branching-Releases.md
- docs/ADR-002-Persistencia-Migraciones.md
- docs/ADR-003-Dockerizacion-Configuracion.md

## Evidencias

El directorio evidence contiene registros de configuración, tickets, Pull Requests, pipelines, pruebas, releases, despliegues, promoción, rollback e indicadores.

## Estado del proyecto

Release estable v1.0.0 publicada y desplegada en los tres ambientes locales.

Proyecto desarrollado con fines académicos.