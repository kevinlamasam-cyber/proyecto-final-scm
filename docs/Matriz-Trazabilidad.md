# Matriz de trazabilidad — SCM Task Manager

## Trazabilidad de tickets

| Ticket | Objetivo | PR de integración | Evidencia principal |
|---|---|---|---|
| SCM-001 | Gobernanza y convenciones | PR 01 | 01-repositorio |
| SCM-002 | Backend e integración continua | PR 02 | 04-backend |
| SCM-003 | PostgreSQL y migraciones | PR 03 | 06-database |
| SCM-004 | Frontend React | PR 04 | 07-frontend |
| SCM-005 | Dockerización y configuración | PR 05 | 08-docker y 09-configuracion |
| SCM-006 | Registro de artefactos | PR 06 | 10-registry |
| SCM-007 | Ambientes independientes | PR 07 | 12-environments |
| SCM-008 | Automatización de despliegue | PR 08 | 13-deployment |
| SCM-009 | Mejoras y observabilidad | PR 09 | 14-release-v020 y 15-promocion-rollback |
| SCM-010 | Calidad y release estable | PR 10 | 16-release-v100 y 17-despliegue-final |

Los números de PR de esta tabla representan su orden dentro del proyecto, no necesariamente su identificador numérico en GitHub.

## Trazabilidad de releases

| Release | Commit | Artefactos |
|---|---|---|
| v0.1.0 | 4b1be40d27c2d5d81761bcfa8ecd2ee4955b619a | deploy/manifests/v0.1.0.json |
| v0.2.0 | 331f9aa45377685037168e0475283bc39b1c69cf | deploy/manifests/v0.2.0.json |
| v1.0.0 | eeaae5bbb3672d01c95154cb8c95ce80f9eacfd8 | deploy/manifests/v1.0.0.json |

## Trazabilidad de decisiones arquitectónicas

| ADR | Decisión |
|---|---|
| ADR-001 | Estrategia de ramas y releases |
| ADR-002 | Persistencia y migraciones |
| ADR-003 | Dockerización y configuración |

## Trazabilidad de despliegue

Ticket → Rama → Commit → Pull Request → CI → Main → Tag → Release → GHCR → Staging → Producción.

## Consideraciones académicas

La integración mediante Pull Requests y los controles automatizados están implementados.

La acreditación de revisiones independientes debe verificarse mediante el historial de aprobaciones de GitHub.

Las tres releases fueron realizadas en un calendario acelerado. La equivalencia con una periodicidad semanal requiere autorización docente.

La producción corresponde a un ambiente local independiente utilizado para la demostración académica.